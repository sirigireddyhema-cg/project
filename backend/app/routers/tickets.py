from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/tickets", tags=["tickets"])

@router.get("/", response_model=List[schemas.Ticket])
def get_tickets(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    if current_user.role == "admin":
        print(f"[Tickets] User {current_user.name} is ADMIN - Returning ALL tickets")
        tickets = db.query(models.Ticket).all()
    elif current_user.role == "agent":
        print(f"[Tickets] User {current_user.name} is AGENT - Filtering by assigned_to == {current_user.name}")
        tickets = db.query(models.Ticket).filter(
            models.Ticket.assigned_to == current_user.name
        ).all()
        print(f"[Tickets] Found {len(tickets)} tickets for agent {current_user.name}")
    else:
        print(f"[Tickets] User {current_user.name} is USER - Filtering by creator == {current_user.id}")
        tickets = db.query(models.Ticket).filter(
            models.Ticket.created_by == current_user.id
        ).all()
    
    # Populate user_name for all tickets
    result = []
    for t in tickets:
        creator = db.query(models.User).filter(models.User.id == t.created_by).first()
        ticket_data = schemas.Ticket.from_orm(t)
        ticket_data.user_name = creator.name if creator else "Unknown"
        result.append(ticket_data)
        
    return result

@router.post("/", response_model=schemas.Ticket)
def create_ticket(
    ticket: schemas.TicketCreate,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    ticket_count = db.query(models.Ticket).count()
    ticket_number = f"TKT-{str(ticket_count + 1).zfill(3)}"
    
    db_ticket = models.Ticket(
        ticket_number=ticket_number,
        type=ticket.type,
        project_name=ticket.project_name,
        description=ticket.description,
        status="open",
        assigned_to="System",
        created_by=current_user.id
    )
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)
    
    # Send welcome message from System
    welcome_msg = models.Message(
        ticket_id=db_ticket.id,
        user_id=current_user.id, # Using current_user.id for simplicity, Message model has user_id
        text=f"Hello! I'm the automated support system. I'll help you with your {ticket.type} issue. Please describe your problem and I'll do my best to assist you.",
        is_system=True
    )
    db.add(welcome_msg)
    db.commit()
    
    return db_ticket

@router.get("/{ticket_id}", response_model=schemas.Ticket)
def get_ticket(
    ticket_id: int,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    ticket = db.query(models.Ticket).filter(models.Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    if current_user.role == "user" and ticket.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if current_user.role == "agent" and ticket.assigned_to != current_user.name:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    creator = db.query(models.User).filter(models.User.id == ticket.created_by).first()
    ticket_data = schemas.Ticket.from_orm(ticket)
    ticket_data.user_name = creator.name if creator else "Unknown"
    
    return ticket_data

@router.put("/{ticket_id}", response_model=schemas.Ticket)
def update_ticket(
    ticket_id: int,
    ticket_update: schemas.TicketUpdate,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in ["admin", "agent"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    ticket = db.query(models.Ticket).filter(models.Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    if ticket_update.status:
        ticket.status = ticket_update.status
    if ticket_update.assigned_to is not None:
        ticket.assigned_to = ticket_update.assigned_to
    
    ticket.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(ticket)
    return ticket

@router.get("/{ticket_id}/messages", response_model=List[schemas.Message])
def get_messages(
    ticket_id: int,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    ticket = db.query(models.Ticket).filter(models.Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    if current_user.role == "user" and ticket.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if current_user.role == "agent" and ticket.assigned_to != current_user.name:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    messages = db.query(models.Message).filter(
        models.Message.ticket_id == ticket_id
    ).order_by(models.Message.timestamp).all()
    
    result = []
    for msg in messages:
        user = db.query(models.User).filter(models.User.id == msg.user_id).first()
        result.append({
            "id": msg.id,
            "ticket_id": msg.ticket_id,
            "user_id": msg.user_id,
            "text": msg.text,
            "timestamp": msg.timestamp,
            "is_system": msg.is_system,
            "user_name": "System" if msg.is_system else (user.name if user else "Unknown"),
            "user_role": "system" if msg.is_system else (user.role if user else "user")
        })
    
    return result
