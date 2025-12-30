# 🚀 Quick Start Guide - Support Ticket System

## ✅ Admin Login Fixed!

The password has been updated to use SHA256 hashing.

### Start the System

**1. Start Backend:**
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

**2. Start Frontend (in new terminal):**
```bash
cd frontend
npm run dev
```

### Login Credentials

- **Email:** `admin@example.com`
- **Password:** `admin`

### Access Points

- **Frontend:** http://localhost:5173
- **Backend API Docs:** http://localhost:8000/docs
- **Backend Health:** http://localhost:8000/health

### If Login Still Doesn't Work

Run this command to update the password:
```bash
cd backend
python update_password.py
```

Then restart the backend server.

## System Features

✅ Role-based authentication (Admin, Agent, User)
✅ Ticket management with visibility rules
✅ Direct chat messaging
✅ WebSocket real-time communication
✅ Agent approval workflow
✅ User management
✅ Ticket filtering

## Troubleshooting

**Backend not starting?**
- Make sure port 8000 is not in use
- Check if virtual environment is activated

**Frontend not connecting?**
- Verify backend is running on port 8000
- Check browser console for errors
- Make sure `.env` file exists in frontend folder

**Login fails?**
- Run `python update_password.py` in backend folder
- Restart backend server
- Clear browser cache/localStorage
