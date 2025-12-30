# Support Ticket System

Full-stack support ticket management system with real-time chat.

## Project Structure

This project consists of two separate applications:

### Backend (FastAPI)
- Location: `support-ticket-backend/`
- Technology: Python, FastAPI, SQLAlchemy, WebSocket
- Database: SQLite (PostgreSQL-ready)
- Port: 80

### Frontend (React)
- Location: `support-ticket-frontend/`
- Technology: React, Vite, Tailwind CSS
- Port: 5173

## Quick Start

### 1. Run the setup script
```bash
# Windows
setup-projects.bat
```

This will create two separate folders on your Desktop:
- `support-ticket-backend`
- `support-ticket-frontend`

### 2. Start Backend
```bash
cd support-ticket-backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python init_db.py
uvicorn app.main:app --reload --port 8000
```

### 3. Start Frontend (in a new terminal)
```bash
cd support-ticket-frontend
npm install
npm run dev
```

### 4. Access the application
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Default Credentials
- Admin: admin@example.com / admin

## Features
- ✅ Role-based access (Admin, Agent, User)
- ✅ Ticket management with auto-assignment
- ✅ Real-time WebSocket chat
- ✅ User and agent management
- ✅ Analytics dashboard
- ✅ Advanced filtering
- ✅ JWT authentication
- ✅ SQLite/PostgreSQL support

## Tech Stack
**Backend:**
- FastAPI
- SQLAlchemy
- WebSocket
- JWT Authentication
- SQLite/PostgreSQL

**Frontend:**
- React 19
- Vite
- Tailwind CSS
- React Router
- Lucide Icons

## Documentation
- Backend: See `support-ticket-backend/README.md`
- Frontend: See `support-ticket-frontend/README.md`
