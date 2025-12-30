import React, { useState, useEffect } from 'react';
import { Circle, UserCheck, Trash2, CheckCircle } from 'lucide-react';
import api from '../../services/api';

const ManageAgents = () => {
    const [agents, setAgents] = useState([]);
    const [pendingAgents, setPendingAgents] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const allUsers = await api.getUsers();
            setAgents(allUsers.filter(u => u.role === 'agent' && u.is_approved));

            const pending = await api.getPendingAgents();
            setPendingAgents(pending);
        } catch (error) {
            console.error('Error loading agents:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleApprove = async (agentId) => {
        try {
            await api.approveUser(agentId);
            await loadData();
        } catch (error) {
            alert('Error approving agent: ' + error.message);
        }
    };

    const handleDelete = async (agentId) => {
        if (window.confirm('Are you sure you want to delete this agent?')) {
            try {
                await api.deleteUser(agentId);
                await loadData();
            } catch (error) {
                alert('Error deleting agent: ' + error.message);
            }
        }
    };

    if (loading) {
        return <div className="text-center py-12">Loading agents...</div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Agent Force Management</h1>

            {/* Pending Approvals */}
            {pendingAgents.length > 0 && (
                <div className="bg-yellow-50 border-2 border-yellow-100 rounded-2xl p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-yellow-800 mb-4 flex items-center gap-2">
                        <UserCheck className="w-5 h-5" />
                        Applications Pending Review ({pendingAgents.length})
                    </h2>
                    <div className="grid gap-4">
                        {pendingAgents.map(agent => (
                            <div key={agent.id} className="bg-white p-4 rounded-xl border border-yellow-200 flex items-center justify-between shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 font-bold">
                                        {agent.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{agent.name}</p>
                                        <p className="text-sm text-gray-500">{agent.email}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleApprove(agent.id)}
                                        className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 shadow-lg shadow-green-100"
                                    >
                                        <CheckCircle size={18} />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleDelete(agent.id)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Active Agents */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800">Verified Support Agents</h2>
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase tracking-widest">
                        {agents.length} Active
                    </span>
                </div>
                <div className="divide-y divide-gray-50">
                    {agents.length === 0 ? (
                        <div className="p-12 text-center text-gray-400 font-medium">
                            No verified agents found in the system.
                        </div>
                    ) : (
                        agents.map(agent => (
                            <div key={agent.id} className="px-8 py-5 flex items-center justify-between hover:bg-blue-50/20 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm ring-2 ring-blue-50/50">
                                        {agent.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{agent.name}</p>
                                        <p className="text-sm text-gray-500 font-medium">{agent.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-2">
                                        <Circle className="w-2.5 h-2.5 text-green-500 fill-current animate-pulse" />
                                        <span className="text-xs font-bold text-green-600 uppercase tracking-widest">Online</span>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(agent.id)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageAgents;
