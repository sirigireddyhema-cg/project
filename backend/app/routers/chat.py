from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from sqlalchemy.orm import Session
from jose import JWTError, jwt
import json

from .. import models, auth
from ..database import get_db
from ..websocket import manager

router = APIRouter(tags=["chat"])

async def get_user_from_token(token: str, db: Session):
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            return None
        user = db.query(models.User).filter(models.User.email == email).first()
        return user
    except JWTError:
        return None

@router.websocket("/ws/ticket/{ticket_id}")
async def websocket_endpoint(websocket: WebSocket, ticket_id: int):
    # Get token from query params
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=1008)
        return
    
    # Get database session
    db = next(get_db())
    
    # Verify user
    user = await get_user_from_token(token, db)
    if not user:
        print(f"[WS] Connection REJECTED for ticket {ticket_id}: Invalid token")
        await websocket.close(code=1008)
        return
    
    # Verify ticket exists and user has access
    ticket = db.query(models.Ticket).filter(models.Ticket.id == ticket_id).first()
    if not ticket:
        print(f"[WS] Connection REJECTED: Ticket {ticket_id} not found")
        await websocket.close(code=1008)
        return
    
    if user.role == "user" and ticket.created_by != user.id:
        print(f"[WS] Connection REJECTED: User {user.id} not authorized for ticket {ticket_id}")
        await websocket.close(code=1008)
        return
    
    if user.role == "agent" and ticket.assigned_to != user.name:
        print(f"[WS] Connection REJECTED: Agent {user.name} not assigned to ticket {ticket_id}")
        await websocket.close(code=1008)
        return
    
    # Connect
    print(f"[WS] Connection ACCEPTED: User {user.name} ({user.role}) for ticket {ticket_id}")
    await manager.connect(websocket, ticket_id)
    
    try:
        while True:
            # Receive message
            data = await websocket.receive_text()
            
            # Admin can view but NOT send messages
            if user.role == "admin":
                print(f"[WS] Blocked: Admin {user.name} attempted to send message to ticket {ticket_id}")
                continue

            message_data = json.loads(data)
            
            # Save message to database
            db_message = models.Message(
                ticket_id=ticket_id,
                user_id=user.id,
                text=message_data.get("text", "")
            )
            db.add(db_message)
            db.commit()
            db.refresh(db_message)
            
            # Broadcast to all connected clients
            broadcast_data = {
                "id": db_message.id,
                "ticket_id": ticket_id,
                "user_id": user.id,
                "user_name": user.name,
                "user_role": user.role,
                "text": db_message.text,
                "timestamp": db_message.timestamp.isoformat()
            }
            await manager.broadcast(broadcast_data, ticket_id)
            
    except WebSocketDisconnect:
        manager.disconnect(websocket, ticket_id)
    finally:
        db.close()
