import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TicketProvider } from './context/TicketContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import DashboardLayout from './layouts/DashboardLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageAgents from './pages/admin/ManageAgents';
import ManageUsers from './pages/admin/ManageUsers';
import AllTickets from './pages/admin/AllTickets';
import AgentDashboard from './pages/agent/AgentDashboard';
import UserDashboard from './pages/user/UserDashboard';
import TicketPage from './pages/TicketPage';
import CreateTicket from './pages/user/CreateTicket';
import Signup from './pages/Signup';

const Home = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'agent') return <Navigate to="/agent" replace />;
  return <Navigate to="/user" replace />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <TicketProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/" element={<Home />} />

            {/* Admin Routes */}
            <Route element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/agents" element={<ManageAgents />} />
              <Route path="/admin/users" element={<ManageUsers />} />
              <Route path="/admin/tickets" element={<AllTickets />} />
              <Route path="/admin/tickets/:id" element={<TicketPage />} />
            </Route>

            {/* Agent Routes */}
            <Route element={
              <ProtectedRoute allowedRoles={['agent']}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="/agent" element={<AgentDashboard />} />
              <Route path="/agent/tickets/:id" element={<TicketPage />} />
            </Route>

            {/* User Routes */}
            <Route element={
              <ProtectedRoute allowedRoles={['user']}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="/user" element={<UserDashboard />} />
              <Route path="/user/create" element={<CreateTicket />} />
              <Route path="/user/tickets/:id" element={<TicketPage />} />
            </Route>

          </Routes>
        </TicketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
