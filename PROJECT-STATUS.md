# Support Ticket System - Complete Project

## ✅ Completed Features

### Backend (FastAPI)
- ✅ User authentication with JWT
- ✅ Role-based access (Admin, Agent, User)
- ✅ Ticket CRUD operations
- ✅ **Role-based ticket visibility:**
  - Users: See only their own tickets
  - Agents: See only tickets assigned to them
  - Admins: See all tickets
- ✅ Direct chat messaging system
- ✅ WebSocket real-time chat
- ✅ SQLite database (PostgreSQL-ready)
- ✅ Agent approval workflow

### Frontend (React)
- ✅ Authentication (Login/Signup)
- ✅ Role-based dashboards
- ✅ Ticket creation with type selection
- ✅ Ticket management
- ✅ User analytics dashboard
- ✅ Admin features:
  - Manage Users
  - Manage Agents (online/offline status)
  - All Tickets view with filters
  - Agent approval
- ✅ Automatic ticket assignment (System → Agent)

## 🚀 How to Run

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python init_db.py
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔐 Default Credentials
- Admin: admin@example.com / admin

## 📝 Ticket Visibility Rules
1. **User creates ticket** → Visible to User and Admin only
2. **System assigned** → Still visible only to User and Admin
3. **Agent assigned** → Now visible to User, Admin, and that specific Agent
4. **Agents** → Only see tickets assigned to them (not all tickets)

## 🎯 Current Status
- Backend: ✅ Running on port 80
- Frontend: ✅ Running on port 5173
- Database: ✅ Initialized with admin user
- Messaging: ✅ Direct chat system ready
