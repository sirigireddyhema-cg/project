from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: int
    is_approved: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Ticket Schemas
class TicketBase(BaseModel):
    type: str
    project_name: str
    description: str

class TicketCreate(TicketBase):
    pass

class TicketUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None

class Ticket(BaseModel):
    id: int
    ticket_number: str
    type: str
    project_name: str
    description: str
    status: str
    assigned_to: Optional[str]
    created_by: int
    created_at: datetime
    updated_at: datetime
    user_name: Optional[str] = None

    class Config:
        from_attributes = True

# Message Schemas
class MessageCreate(BaseModel):
    text: str

class Message(BaseModel):
    id: int
    ticket_id: int
    user_id: int
    text: str
    timestamp: datetime
    user_name: str
    user_role: str
    is_system: bool = False

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
