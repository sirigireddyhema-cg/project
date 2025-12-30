import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Circle, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TicketList = ({ tickets }) => {
    const { user } = useAuth();
    const location = useLocation();

    // Determine base path for links based on role
    const getBasePath = () => {
        if (user.role === 'admin') return '/admin/tickets';
        if (user.role === 'agent') return '/agent/tickets';
        return '/user/tickets';
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'open': return <Circle className="text-green-500" size={16} />;
            case 'in-progress': return <Clock className="text-yellow-500" size={16} />;
            case 'closed': return <CheckCircle className="text-gray-500" size={16} />;
            default: return <Circle size={16} />;
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-700 border-red-200';
            case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'low': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    if (!tickets.length) {
        return (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-100">
                <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="text-gray-400" size={24} />
                </div>
                <h3 className="text-lg font-medium text-gray-900">No tickets found</h3>
                <p className="text-gray-500">You're all caught up!</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ticket ID</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Project Name</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Assigned To</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Updated</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {tickets.map((ticket) => (
                            <tr key={ticket.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-sm font-bold text-blue-600">{ticket.id}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-sm text-gray-700">{ticket.type}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-sm font-medium text-gray-900">{ticket.project_name}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-sm text-gray-600 truncate max-w-xs block">{ticket.description}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {ticket.assigned_to === 'System' ? (
                                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                                            System
                                        </span>
                                    ) : (
                                        <span className="text-sm text-gray-500">{ticket.assigned_to || 'Unassigned'}</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                        {getStatusIcon(ticket.status)}
                                        <span className="text-sm capitalize font-medium text-gray-700">{ticket.status}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(ticket.updated_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <Link
                                        to={`${getBasePath()}/${ticket.id}`}
                                        className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all text-xs font-bold"
                                    >
                                        Chat
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TicketList;
