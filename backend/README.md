# FastAPI Backend for Support Ticket System

## Setup

1. **Create virtual environment:**
```bash
python -m venv venv
```

2. **Activate virtual environment:**
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Initialize database:**
```bash
python init_db.py
```

5. **Run the server:**
```bash
uvicorn app.main:app --reload --port 8000
```

## Default Admin Credentials
- Email: `admin@example.com`
- Password: `admin`

## API Documentation
Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Database Migration to PostgreSQL

To switch from SQLite to PostgreSQL:

1. Install PostgreSQL driver:
```bash
pip install psycopg2-binary
```

2. Update `.env` file:
```
DATABASE_URL=postgresql://username:password@localhost/support_tickets
```

3. Run init_db.py again to create tables in PostgreSQL

## WebSocket Chat

Connect to WebSocket for real-time chat:
```
ws://localhost:8000/ws/ticket/{ticket_id}?token={jwt_token}
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login (returns JWT token)
- `GET /api/auth/me` - Get current user info

### Tickets
- `GET /api/tickets` - List tickets
- `POST /api/tickets` - Create ticket
- `GET /api/tickets/{id}` - Get ticket details
- `PUT /api/tickets/{id}` - Update ticket
- `GET /api/tickets/{id}/messages` - Get chat history

### Users (Admin only)
- `GET /api/users` - List all users
- `DELETE /api/users/{id}` - Delete user
- `PUT /api/users/{id}/approve` - Approve agent
- `GET /api/users/pending-agents` - Get pending agents

### WebSocket
- `WS /ws/ticket/{ticket_id}` - Real-time chat
