
# # backend/app/scripts/ingest_kb.py
# """
# Ingest KB defaults into:
# - public.tickets
# - public.messages (system answers)
# - vec.ticket_embeddings (pgvector)
# - vec.answer_embeddings (pgvector)

# Uses Google Gen AI SDK (`from google import genai`) and controlled output dimensionality.
# """

# import os
# import json
# import uuid
# from pathlib import Path
# from datetime import datetime
# from typing import Dict, Any

# # ---------- robust dotenv loading ----------
# from dotenv import load_dotenv
# HERE = Path(__file__).resolve()
# BACKEND_DIR = HERE.parents[2]           # .../backend
# APP_DIR     = HERE.parents[1]           # .../backend/app

# # Try backend/.env first, then app/.env
# env_loaded = False
# for env_path in [BACKEND_DIR / ".env", APP_DIR / ".env"]:
#     if env_path.exists():
#         load_dotenv(dotenv_path=env_path)
#         env_loaded = True
#         break
# if not env_loaded:
#     load_dotenv()  # fallback to default lookup
# DATABASE_URL="postgresql+psycopg://supportadmin:Harsh-123@customer-support-server.postgres.database.azure.com:5432/ticket_system?sslmode=require"
# from sqlalchemy import create_engine, text
# from sqlalchemy.engine import Engine

# # pgvector adapter for psycopg + SQLAlchemy
# from pgvector.psycopg import register_vector, Vector

# # NEW SDK import
# from google import genai

# # --------- ENV ---------
# DATABASE_URL     = os.getenv("DATABASE_URL")
# GOOGLE_API_KEY   = os.getenv("GOOGLE_API_KEY")

# EMBED_MODEL      = os.getenv("GEMINI_EMBED_MODEL", "text-embedding-004")
# EMBED_DIM        = int(os.getenv("EMBED_DIM", "768"))

# # Default KB path: backend/app/data/kb_defaults.json
# KB_FILE_ENV      = os.getenv("KB_FILE", "./app/data/kb_defaults.json")
# KB_FILE          = (BACKEND_DIR / KB_FILE_ENV).resolve()

# KB_PROJECT_NAME  = os.getenv("KB_PROJECT_NAME", "KB")
# KB_ASSIGNED_TO   = os.getenv("KB_ASSIGNED_TO", "System")
# KB_TICKET_STATUS = os.getenv("KB_TICKET_STATUS", "closed")

# if not DATABASE_URL:
#     raise RuntimeError("DATABASE_URL is not set (.env)")
# if not GOOGLE_API_KEY:
#     raise RuntimeError("GOOGLE_API_KEY is not set (.env)")

# import truststore
# ssl_context = truststore.SSLContext() # Uses Windows certificate store

# from google import genai
# client = genai.Client(
#     http_options={
#         "verify": ssl_context,  # Critical: trust Windows cert store
#         "timeout": 30.0
#     }
# )

# # Client (auto-picks GOOGLE_API_KEY)
# client = genai.Client()  # or genai.Client(api_key=GOOGLE_API_KEY)


# def get_engine() -> Engine:
#     return create_engine(DATABASE_URL, pool_pre_ping=True)


# def embed_text(text_value: str) -> list[float]:
#     """
#     Calls Google Gen AI embeddings with controlled output_dimensionality.
#     Returns list[float] of length EMBED_DIM.
#     """
#     tv = (text_value or "").strip()
#     if not tv:
#         return [0.0] * EMBED_DIM

#     result = client.models.embed_content(
#         model=EMBED_MODEL,
#         contents=[tv],
#         config=genai.types.EmbedContentConfig(output_dimensionality=EMBED_DIM)
#     )
#     vec = result.embeddings[0].values

#     # Defensive normalization
#     if len(vec) > EMBED_DIM:
#         vec = vec[:EMBED_DIM]
#     elif len(vec) < EMBED_DIM:
#         vec += [0.0] * (EMBED_DIM - len(vec))
#     return vec


# def create_vec_objects(engine: Engine):
#     """Create vec schema, extension, tables, and indexes if not exist."""
#     ddl = f"""
#     CREATE SCHEMA IF NOT EXISTS vec;
#     CREATE EXTENSION IF NOT EXISTS vector;

#     CREATE TABLE IF NOT EXISTS vec.ticket_embeddings (
#       ticket_id   BIGINT PRIMARY KEY REFERENCES public.tickets(id) ON DELETE CASCADE,
#       content     TEXT NOT NULL,
#       embedding   VECTOR({EMBED_DIM}) NOT NULL,
#       metadata    JSONB DEFAULT '{{}}'::jsonb,
#       created_at  TIMESTAMPTZ DEFAULT NOW()
#     );

#     CREATE TABLE IF NOT EXISTS vec.answer_embeddings (
#       id          BIGSERIAL PRIMARY KEY,
#       ticket_id   BIGINT REFERENCES public.tickets(id) ON DELETE CASCADE,
#       message_id  BIGINT REFERENCES public.messages(id) ON DELETE CASCADE,
#       content     TEXT NOT NULL,
#       embedding   VECTOR({EMBED_DIM}) NOT NULL,
#       metadata    JSONB DEFAULT '{{}}'::jsonb,
#       created_at  TIMESTAMPTZ DEFAULT NOW()
#     );

#     -- Cosine distance (ivfflat). Tune 'lists' as data grows.
#     CREATE INDEX IF NOT EXISTS ticket_embeddings_cosine_idx
#       ON vec.ticket_embeddings
#       USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

#     CREATE INDEX IF NOT EXISTS answer_embeddings_cosine_idx
#       ON vec.answer_embeddings
#       USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
#     """
#     with engine.begin() as conn:
#         raw = conn.connection.driver_connection  # SA → psycopg
#         register_vector(raw)
#         conn.exec_driver_sql(ddl)
#         conn.exec_driver_sql("ANALYZE vec.ticket_embeddings;")
#         conn.exec_driver_sql("ANALYZE vec.answer_embeddings;")


# # def generate_ticket_number(prefix: str = "KB") -> str:
# #     ts = datetime.utcnow().strftime("%Y%m%d")
# #     rnd = uuid.uuid4().hex[:8].upper()
# #     return f"{prefix}-{ts}-{rnd}"

# from datetime import datetime, UTC

# def generate_ticket_number(prefix: str = "KB") -> str:
#     ts = datetime.now(UTC).strftime("%Y%m%d")  # ← replaces datetime.utcnow()
#     rnd = uuid.uuid4().hex[:8].upper()
#     return f"{prefix}-{ts}-{rnd}"


# def find_existing_ticket(conn, category: str, description: str, project_name: str):
#     # "type" is a SQL keyword; your column is named 'type', so we quote it.
#     row = conn.execute(
#         text("""
#             SELECT id FROM public.tickets
#             WHERE "type" = :cat
#               AND project_name = :proj
#               AND description = :desc
#             LIMIT 1
#         """),
#         {"cat": category, "proj": project_name, "desc": description}
#     ).fetchone()
#     return int(row[0]) if row else None


# def insert_ticket(conn, item: Dict[str, Any]) -> int:
#     """Insert a KB ticket row into public.tickets and return ticket_id."""
#     ticket_number = generate_ticket_number("KB")
#     row = conn.execute(
#         text("""
#             INSERT INTO public.tickets
#                 (ticket_number, "type", project_name, description, status, assigned_to, created_by, created_at, updated_at)
#             VALUES
#                 (:ticket_number, :type, :project_name, :description, :status, :assigned_to, :created_by, NOW(), NOW())
#             RETURNING id
#         """),
#         {
#             "ticket_number": ticket_number,
#             "type": item["category"],         # map category → tickets.type
#             "project_name": KB_PROJECT_NAME,  # "KB"
#             "description": item["ticket"],
#             "status": KB_TICKET_STATUS,       # keep KB items out of active queues
#             "assigned_to": KB_ASSIGNED_TO,    # "System"
#             "created_by": None                # system KB → no user
#         }
#     ).fetchone()
#     return int(row[0])


# def insert_system_answer_message(conn, ticket_id: int, answer_text: str) -> int:
#     """
#     Insert a system message into public.messages and return message_id.
#     messages schema: id, ticket_id, user_id, text, timestamp, is_system
#     """
#     row = conn.execute(
#         text("""
#             INSERT INTO public.messages (ticket_id, user_id, "text", timestamp, is_system)
#             VALUES (:tid, NULL, :txt, NOW(), TRUE)
#             RETURNING id
#         """),
#         {"tid": ticket_id, "txt": answer_text}
#     ).fetchone()
#     return int(row[0])


# def upsert_ticket_embedding(conn, ticket_id: int, content: str, vec, metadata: Dict[str, Any]):
#     raw = conn.connection.driver_connection
#     register_vector(raw)
#     conn.execute(
#         text("""
#             INSERT INTO vec.ticket_embeddings (ticket_id, content, embedding, metadata, created_at)
#             VALUES (:tid, :content, :emb, :meta::jsonb, NOW())
#             ON CONFLICT (ticket_id) DO UPDATE
#               SET content   = EXCLUDED.content,
#                   embedding = EXCLUDED.embedding,
#                   metadata  = EXCLUDED.metadata
#         """),
#         {"tid": ticket_id, "content": content, "emb": Vector(vec), "meta": json.dumps(metadata)}
#     )


# def insert_answer_embedding(conn, ticket_id: int, message_id: int, content: str, vec, metadata: Dict[str, Any]):
#     raw = conn.connection.driver_connection
#     register_vector(raw)
#     conn.execute(
#         text("""
#             INSERT INTO vec.answer_embeddings (ticket_id, message_id, content, embedding, metadata, created_at)
#             VALUES (:tid, :mid, :content, :emb, :meta::jsonb, NOW())
#         """),
#         {"tid": ticket_id, "mid": message_id, "content": content, "emb": Vector(vec), "meta": json.dumps(metadata)}
#     )


# def main():
#     engine = get_engine()
#     create_vec_objects(engine)

#     if not KB_FILE.exists():
#         raise FileNotFoundError(f"KB file not found: {KB_FILE}")
#     kb_items = json.loads(KB_FILE.read_text(encoding="utf-8"))

#     created, reused = 0, 0

#     with engine.begin() as conn:
#         for item in kb_items:
#             category    = item.get("category", "General").strip()
#             ticket_text = item["ticket"].strip()
#             answer_text = item["answer"].strip()

#             # a) reuse or create ticket
#             existing_id = find_existing_ticket(conn, category, ticket_text, KB_PROJECT_NAME)
#             if existing_id:
#                 ticket_id = existing_id
#                 reused += 1
#             else:
#                 ticket_id = insert_ticket(conn, item)
#                 created += 1

#             # b) system answer message
#             message_id = insert_system_answer_message(conn, ticket_id, answer_text)

#             # c) embeddings
#             t_vec = embed_text(ticket_text)
#             a_vec = embed_text(answer_text)

#             common_meta = {
#                 "category": category,
#                 "kb_id": item.get("id"),
#                 "tags": item.get("tags", []),
#                 "severity": item.get("severity", "low"),
#                 "created_by": item.get("created_by", "system"),
#                 "source": item.get("source", "default"),
#                 "language": item.get("language", "en"),
#                 "project_name": KB_PROJECT_NAME
#             }

#             upsert_ticket_embedding(conn, ticket_id, ticket_text, t_vec, common_meta)
#             insert_answer_embedding(conn, ticket_id, message_id, answer_text, a_vec, common_meta)

#     print(f"[{datetime.utcnow().isoformat()}] KB ingestion complete. created={created}, reused={reused}")


# if __name__ == "__main__":
#     main()



# backend/app/scripts/ingest_kb.py
"""
Ingest KB defaults into:
- public.tickets
- public.messages (system answers)
- vec.ticket_embeddings (pgvector)
- vec.answer_embeddings (pgvector)

Uses Google Gen AI SDK (`from google import genai`) and controlled output dimensionality.

TLS/Zscaler note:
- We use `truststore` to build an SSLContext that uses the Windows certificate store (Zscaler trusted),
  and attach it to httpx transports via HttpOptions client_args/async_client_args. This ensures TLS
  verification succeeds without disabling security.
"""

import os
import json
import uuid
from pathlib import Path
from typing import Dict, Any
from datetime import datetime, UTC

# ---------- robust dotenv loading ----------
from dotenv import load_dotenv

HERE = Path(__file__).resolve()
BACKEND_DIR = HERE.parents[2]           # .../backend
APP_DIR     = HERE.parents[1]           # .../backend/app

# Try backend/.env first, then app/.env, else default lookup
env_loaded = False
for env_path in [BACKEND_DIR / ".env", APP_DIR / ".env"]:
    if env_path.exists():
        load_dotenv(dotenv_path=env_path)
        env_loaded = True
        break
if not env_loaded:
    load_dotenv()  # fallback to default lookup

# --------- ENV ---------
DATABASE_URL     = os.getenv("DATABASE_URL")
GOOGLE_API_KEY   = os.getenv("GOOGLE_API_KEY")

# Your original default was "text-embedding-004"; docs often show "gemini-embedding-001".
# Keep the environment override so you can switch without code changes.
EMBED_MODEL      = os.getenv("GEMINI_EMBED_MODEL", "text-embedding-004")
EMBED_DIM        = int(os.getenv("EMBED_DIM", "768"))

# Default KB path: backend/app/data/kb_defaults.json
KB_FILE_ENV      = os.getenv("KB_FILE", "./app/data/kb_defaults.json")
KB_FILE          = (BACKEND_DIR / KB_FILE_ENV).resolve()

KB_PROJECT_NAME  = os.getenv("KB_PROJECT_NAME", "KB")
KB_ASSIGNED_TO   = os.getenv("KB_ASSIGNED_TO", "System")
KB_TICKET_STATUS = os.getenv("KB_TICKET_STATUS", "closed")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set (.env)")
if not GOOGLE_API_KEY:
    raise RuntimeError("GOOGLE_API_KEY is not set (.env)")

# ---------- DB + pgvector ----------
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from pgvector.psycopg import register_vector, Vector

# ---------- Google GenAI + TLS (Zscaler trust via Windows store) ----------
import ssl
import httpx
import truststore
from google import genai
from google.genai import types

# Build SSLContext that uses the OS trust store (Windows CryptoAPI).
ssl_context = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)

# Create transports that use our SSLContext.
http_transport = httpx.HTTPTransport(verify=ssl_context)
async_transport = httpx.AsyncHTTPTransport(verify=ssl_context)

# Construct the GenAI client once, attaching transports via HttpOptions.
# Also set API version explicitly to v1 for stable endpoints.
# client = genai.Client(
#     api_key=GOOGLE_API_KEY,
#     http_options=types.HttpOptions(
#         client_args={"transport": http_transport},
#         async_client_args={"transport": async_transport},
#         timeout=30_000,  # 30s in milliseconds
#         api_version="v1",
#     ),
# )


client = genai.Client(
    api_key=GOOGLE_API_KEY,
    http_options=types.HttpOptions(
        client_args={
            "transport": http_transport,
            "follow_redirects": True,        # ← follow redirects
        },
        async_client_args={
            "transport": async_transport,
            "follow_redirects": True,        # ← follow redirects
        },
        timeout=30_000,
        api_version="v1",
    ),
)


# ---------- Diagnostics helpers ----------
def _diagnose_embed_http(tv: str) -> None:
    """
    If the SDK returns a non-JSON body (JSONDecodeError), this direct HTTP
    diagnostic checks the raw status/body from the Gemini embeddings endpoint.
    This often reveals Zscaler block pages (HTML), 401/403, or 404 model issues.

    NOTE: This is diagnostic output only.
    """
    try:
        # Gemini Developer API v1 embeddings endpoint.
        url = (
            f"https://generativelanguage.googleapis.com/v1/"
            f"models/{EMBED_MODEL}:embedContent?key={GOOGLE_API_KEY}"
        )

        # Minimal payload; the service accepts JSON with 'content' and optional outputDimensionality.
        payload = {
            "content": {"role": "user", "parts": [{"text": tv}]},
            "outputDimensionality": EMBED_DIM,
        }

        r = httpx.post(url, json=payload, verify=ssl_context, timeout=15)
        head = r.text[:500].replace("\n", " ")
        print(f"[diagnose] status={r.status_code} len={len(r.text)} head={head!r}")
    except Exception as e:
        print(f"[diagnose] direct HTTP check failed: {e!r}")

# ---------- DB helpers ----------
def get_engine() -> Engine:
    return create_engine(DATABASE_URL, pool_pre_ping=True)

# ---------- Embeddings ----------
def embed_text(text_value: str) -> list[float]:
    """
    Calls Google Gen AI embeddings with controlled output_dimensionality.
    Returns list[float] of length EMBED_DIM.
    """
    tv = (text_value or "").strip()
    if not tv:
        return [0.0] * EMBED_DIM

    try:
        result = client.models.embed_content(
            model=EMBED_MODEL,
            contents=[tv],
            config=types.EmbedContentConfig(output_dimensionality=EMBED_DIM),
        )
    except Exception as e:
        # If the SDK couldn't parse the response (often HTML/Zscaler), run a direct HTTP diagnostic.
        print(f"[error] embed_content raised: {e!r} — running diagnostics")
        _diagnose_embed_http(tv)
        # Re-raise so the caller sees the issue.
        raise

    # Defensive parsing
    if not getattr(result, "embeddings", None):
        print("[error] SDK returned empty embeddings; running diagnostics")
        _diagnose_embed_http(tv)
        raise RuntimeError("No embeddings returned from Gemini API")

    vec = result.embeddings[0].values

    # Defensive normalization
    if len(vec) > EMBED_DIM:
        vec = vec[:EMBED_DIM]
    elif len(vec) < EMBED_DIM:
        vec += [0.0] * (EMBED_DIM - len(vec))
    return vec

# ---------- Schema / Tables ----------
def create_vec_objects(engine: Engine):
    """Create vec schema, extension, tables, and indexes if not exist."""
    ddl = f"""
    CREATE SCHEMA IF NOT EXISTS vec;
    CREATE EXTENSION IF NOT EXISTS vector;

    CREATE TABLE IF NOT EXISTS vec.ticket_embeddings (
      ticket_id   BIGINT PRIMARY KEY REFERENCES public.tickets(id) ON DELETE CASCADE,
      content     TEXT NOT NULL,
      embedding   VECTOR({EMBED_DIM}) NOT NULL,
      metadata    JSONB DEFAULT '{{}}'::jsonb,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS vec.answer_embeddings (
      id          BIGSERIAL PRIMARY KEY,
      ticket_id   BIGINT REFERENCES public.tickets(id) ON DELETE CASCADE,
      message_id  BIGINT REFERENCES public.messages(id) ON DELETE CASCADE,
      content     TEXT NOT NULL,
      embedding   VECTOR({EMBED_DIM}) NOT NULL,
      metadata    JSONB DEFAULT '{{}}'::jsonb,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );

    -- Cosine distance (ivfflat). Tune 'lists' as data grows.
    CREATE INDEX IF NOT EXISTS ticket_embeddings_cosine_idx
      ON vec.ticket_embeddings
      USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

    CREATE INDEX IF NOT EXISTS answer_embeddings_cosine_idx
      ON vec.answer_embeddings
      USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
    """
    with engine.begin() as conn:
        raw = conn.connection.driver_connection  # SA → psycopg
        register_vector(raw)
        conn.exec_driver_sql(ddl)
        conn.exec_driver_sql("ANALYZE vec.ticket_embeddings;")
        conn.exec_driver_sql("ANALYZE vec.answer_embeddings;")

# ---------- Ticket Number ----------
def generate_ticket_number(prefix: str = "KB") -> str:
    ts = datetime.now(UTC).strftime("%Y%m%d")
    rnd = uuid.uuid4().hex[:8].upper()
    return f"{prefix}-{ts}-{rnd}"

# ---------- CRUD ----------
def find_existing_ticket(conn, category: str, description: str, project_name: str):
    # "type" is a SQL keyword; your column is named 'type', so we quote it.
    row = conn.execute(
        text("""
            SELECT id FROM public.tickets
            WHERE "type" = :cat
              AND project_name = :proj
              AND description = :desc
            LIMIT 1
        """),
        {"cat": category, "proj": project_name, "desc": description}
    ).fetchone()
    return int(row[0]) if row else None

def insert_ticket(conn, item: Dict[str, Any]) -> int:
    """Insert a KB ticket row into public.tickets and return ticket_id."""
    ticket_number = generate_ticket_number("KB")
    row = conn.execute(
        text("""
            INSERT INTO public.tickets
                (ticket_number, "type", project_name, description, status, assigned_to, created_by, created_at, updated_at)
            VALUES
                (:ticket_number, :type, :project_name, :description, :status, :assigned_to, :created_by, NOW(), NOW())
            RETURNING id
        """),
        {
            "ticket_number": ticket_number,
            "type": item["category"],         # map category → tickets.type
            "project_name": KB_PROJECT_NAME,  # "KB"
            "description": item["ticket"],
            "status": KB_TICKET_STATUS,       # keep KB items out of active queues
            "assigned_to": KB_ASSIGNED_TO,    # "System"
            "created_by": None                # system KB → no user
        }
    ).fetchone()
    return int(row[0])

def insert_system_answer_message(conn, ticket_id: int, answer_text: str) -> int:
    """
    Insert a system message into public.messages and return message_id.
    messages schema: id, ticket_id, user_id, text, timestamp, is_system
    """
    row = conn.execute(
        text("""
            INSERT INTO public.messages (ticket_id, user_id, "text", timestamp, is_system)
            VALUES (:tid, NULL, :txt, NOW(), TRUE)
            RETURNING id
        """),
        {"tid": ticket_id, "txt": answer_text}
    ).fetchone()
    return int(row[0])

def upsert_ticket_embedding(conn, ticket_id: int, content: str, vec, metadata: Dict[str, Any]):
    raw = conn.connection.driver_connection
    register_vector(raw)
    conn.execute(
        text("""
            INSERT INTO vec.ticket_embeddings (ticket_id, content, embedding, metadata, created_at)
            VALUES (:tid, :content, :emb, :meta::jsonb, NOW())
            ON CONFLICT (ticket_id) DO UPDATE
              SET content   = EXCLUDED.content,
                  embedding = EXCLUDED.embedding,
                  metadata  = EXCLUDED.metadata
        """),
        {"tid": ticket_id, "content": content, "emb": Vector(vec), "meta": json.dumps(metadata)}
    )

def insert_answer_embedding(conn, ticket_id: int, message_id: int, content: str, vec, metadata: Dict[str, Any]):
    raw = conn.connection.driver_connection
    register_vector(raw)
    conn.execute(
        text("""
            INSERT INTO vec.answer_embeddings (ticket_id, message_id, content, embedding, metadata, created_at)
            VALUES (:tid, :mid, :content, :emb, :meta::jsonb, NOW())
        """),
        {"tid": ticket_id, "mid": message_id, "content": content, "emb": Vector(vec), "meta": json.dumps(metadata)}
    )

# ---------- Main ----------
def main():
    engine = get_engine()
    create_vec_objects(engine)

    if not KB_FILE.exists():
        raise FileNotFoundError(f"KB file not found: {KB_FILE}")
    kb_items = json.loads(KB_FILE.read_text(encoding="utf-8"))

    created, reused = 0, 0

    with engine.begin() as conn:
        for item in kb_items:
            category    = item.get("category", "General").strip()
            ticket_text = item["ticket"].strip()
            answer_text = item["answer"].strip()

            # a) reuse or create ticket
            existing_id = find_existing_ticket(conn, category, ticket_text, KB_PROJECT_NAME)
            if existing_id:
                ticket_id = existing_id
                reused += 1
            else:
                ticket_id = insert_ticket(conn, item)
                created += 1

            # b) system answer message
            message_id = insert_system_answer_message(conn, ticket_id, answer_text)

            # c) embeddings
            t_vec = embed_text(ticket_text)
            a_vec = embed_text(answer_text)

            common_meta = {
                "category": category,
                "kb_id": item.get("id"),
                "tags": item.get("tags", []),
                "severity": item.get("severity", "low"),
                "created_by": item.get("created_by", "system"),
                "source": item.get("source", "default"),
                "language": item.get("language", "en"),
                "project_name": KB_PROJECT_NAME
            }

            upsert_ticket_embedding(conn, ticket_id, ticket_text, t_vec, common_meta)
            insert_answer_embedding(conn, ticket_id, message_id, answer_text, a_vec, common_meta)

    print(f"[{datetime.now(UTC).isoformat()}] KB ingestion complete. created={created}, reused={reused}")


def _diagnose_embed_http(tv: str) -> None:
    try:
        url = (
            f"https://generativelanguage.googleapis.com/v1/"
            f"models/{EMBED_MODEL}:embedContent?key={GOOGLE_API_KEY}"
        )
        payload = {
            "content": {"role": "user", "parts": [{"text": tv}]},
            "outputDimensionality": EMBED_DIM,
        }

        with httpx.Client(verify=ssl_context, follow_redirects=True, timeout=15) as s:
            r = s.post(url, json=payload)
            locs = [h.headers.get("Location") for h in r.history if h.headers.get("Location")]
            head = r.text[:500].replace("\n", " ")
            print(f"[diagnose] history_statuses={[h.status_code for h in r.history]} "
                  f"locations={locs} status={r.status_code} len={len(r.text)} head={head!r}")
    except Exception as e:
        print(f"[diagnose] direct HTTP check failed: {e!r}")


if __name__ == "__main__":
    main()
