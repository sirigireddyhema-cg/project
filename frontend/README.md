# Support Ticket System - Frontend

React-based frontend for the Support Ticket System.

## Prerequisites
- Node.js 20.19+ or 22.12+
- npm

## Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
Create a `.env` file in the root directory:
```
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

3. **Run development server:**
```bash
npm run dev
```

4. **Build for production:**
```bash
npm run build
```

## Features
- Role-based authentication (Admin, Agent, User)
- Ticket management with real-time chat
- Admin dashboard for user and agent management
- Analytics and filtering
- Responsive design with Tailwind CSS

## Project Structure
```
src/
├── components/       # Reusable components
├── context/         # React Context (Auth, Tickets)
├── layouts/         # Layout components
├── pages/           # Page components
├── services/        # API service
└── App.jsx          # Main app component
```

## Default Credentials
After backend setup:
- Admin: admin@example.com / admin

## Backend Connection
This frontend connects to the FastAPI backend running on `http://localhost:8000`.
Make sure the backend is running before starting the frontend.
