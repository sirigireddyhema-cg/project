import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Users,
    Ticket,
    PlusCircle,
    LogOut,
    Inbox
} from 'lucide-react';

const Sidebar = () => {
    const { user, logout } = useAuth();

    const getLinks = () => {
        switch (user?.role) {
            case 'admin':
                return [
                    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
                    { to: '/admin/agents', icon: Users, label: 'Manage Agents' },
                    { to: '/admin/users', icon: Users, label: 'Manage Users' },
                    { to: '/admin/tickets', icon: Ticket, label: 'All Tickets' },
                ];
            case 'agent':
                return [
                    { to: '/agent', icon: LayoutDashboard, label: 'Dashboard' },
                    { to: '/agent/tickets', icon: Inbox, label: 'Ticket Queue' },
                ];
            case 'user':
                return [
                    { to: '/user', icon: LayoutDashboard, label: 'My Tickets' },
                    { to: '/user/create', icon: PlusCircle, label: 'New Ticket' },
                ];
            default:
                return [];
        }
    };

    const links = getLinks();

    return (
        <div className="w-64 bg-slate-900 text-white min-h-screen flex flex-col">
            <div className="p-6 border-b border-slate-800">
                <h1 className="text-xl font-bold flex items-center gap-2">
                    <Ticket className="text-blue-500" />
                    SupportDesk
                </h1>
                <p className="text-xs text-slate-400 mt-2">
                    Logged in as <span className="text-blue-400 capitalize">{user?.role}</span>
                </p>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.to.endsWith('create')} // Exact match only for create if needed, or loosely match
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <link.icon size={20} />
                        {link.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:bg-red-900/20 hover:text-red-400 rounded-lg transition-colors"
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </div >
    );
};

export default Sidebar;
