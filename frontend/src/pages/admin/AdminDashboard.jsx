import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTickets } from '../../context/TicketContext';
import {
    Users,
    Ticket,
    CheckCircle,
    Clock,
    AlertCircle,
    MessageSquare,
    Shield,
    TrendingUp,
    Activity,
    BarChart3,
    ArrowUpRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const AdminDashboard = () => {
    const { user } = useAuth();
    const { tickets, fetchTickets, assignTicket, loading: ticketsLoading } = useTickets();
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [pendingAgents, setPendingAgents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboardData = async () => {
            setLoading(true);
            try {
                await fetchTickets();
                const usersData = await api.getUsers();
                setUsers(usersData);
                const agentsData = await api.getPendingAgents();
                setPendingAgents(agentsData);
            } catch (error) {
                console.error('Error loading dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    const handleApprove = async (agentId) => {
        try {
            await api.approveUser(agentId);
            const agentsData = await api.getPendingAgents();
            setPendingAgents(agentsData);
            const usersData = await api.getUsers();
            setUsers(usersData);
        } catch (error) {
            alert('Error approving agent: ' + error.message);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const stats = [
        { label: 'Total Tickets', value: tickets.length, icon: Ticket, color: 'text-blue-600', bgColor: 'bg-blue-50', iconBg: 'bg-blue-100', trend: 'Global Volume' },
        { label: 'Unresolved', value: tickets.filter(t => t.status !== 'closed').length, icon: Clock, color: 'text-amber-600', bgColor: 'bg-amber-50', iconBg: 'bg-amber-100', trend: 'Active Load' },
        { label: 'Verified Agents', value: users.filter(u => u.role === 'agent' && u.is_approved).length, icon: Shield, color: 'text-indigo-600', bgColor: 'bg-indigo-50', iconBg: 'bg-indigo-100', trend: 'System Staff' },
        { label: 'Active Users', value: users.filter(u => u.role === 'user').length, icon: Users, color: 'text-purple-600', bgColor: 'bg-purple-50', iconBg: 'bg-purple-100', trend: 'Community' },
    ];

    const approvedAgents = users.filter(u => u.role === 'agent' && u.is_approved);

    if (loading && tickets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-3xl border border-gray-100">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-100"></div>
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600 absolute top-0 left-0"></div>
                </div>
                <p className="mt-6 text-gray-900 font-extrabold uppercase tracking-widest text-xs">Initializing Admin Grid</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-10 py-6 animate-in fade-in duration-700">
            {/* Command Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Master Access</span>
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-green-600 text-[10px] font-black uppercase tracking-widest">System Online</span>
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Command Center</h1>
                    <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] mt-2">Enterprise Resource Monitoring & Strategic Oversight</p>
                </div>
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Authenticated As</p>
                        <p className="text-sm font-black text-gray-900">{user?.name}</p>
                    </div>
                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center font-black text-blue-600">
                        {user?.name?.charAt(0)}
                    </div>
                </div>
            </div>

            {/* Global Intel Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, idx) => (
                    <div key={idx} className={`${stat.bgColor} border border-white/50 rounded-[2rem] p-8 shadow-sm transition-all hover:shadow-2xl hover:shadow-gray-200 group relative overflow-hidden`}>
                        <div className="flex justify-between items-start relative z-10">
                            <div>
                                <p className="text-gray-500 font-black text-[10px] uppercase tracking-widest">{stat.label}</p>
                                <p className="text-4xl font-black text-gray-900 mt-2 tracking-tighter">{stat.value}</p>
                                <span className="inline-block mt-4 text-[9px] font-black text-gray-400 uppercase tracking-tighter bg-white/50 px-2 py-1 rounded">
                                    {stat.trend}
                                </span>
                            </div>
                            <div className={`${stat.iconBg} p-4 rounded-2xl group-hover:rotate-12 transition-transform duration-500`}>
                                <stat.icon size={24} className={stat.color} />
                            </div>
                        </div>
                        <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full ${stat.iconBg} opacity-20 blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                {/* Global Ticket Registry */}
                <div className="xl:col-span-2 space-y-8">
                    {/* Pending Approvals Strip */}
                    {pendingAgents.length > 0 && (
                        <div className="bg-amber-900 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-amber-100 border border-amber-800 relative overflow-hidden">
                            <div className="flex items-center gap-5 relative z-10">
                                <div className="bg-amber-500 p-4 rounded-2xl shadow-lg shadow-amber-900/50">
                                    <AlertCircle className="text-white" size={24} />
                                </div>
                                <div>
                                    <h3 className="text-white font-black uppercase tracking-widest text-sm">Staff Verification Required</h3>
                                    <p className="text-amber-300 text-xs font-bold">{pendingAgents.length} agents are awaiting authorization</p>
                                </div>
                            </div>
                            <button
                                onClick={() => navigate('/admin/agents')}
                                className="bg-white text-amber-900 px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-amber-50 transition-all shadow-xl relative z-10"
                            >
                                Authorize Now
                            </button>
                            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-amber-800/20 to-transparent"></div>
                        </div>
                    )}

                    <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-10 py-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center">
                                    <Activity className="text-blue-500" size={24} />
                                </div>
                                <div>
                                    <h2 className="font-black text-gray-900 uppercase tracking-widest text-sm">Global Ticket Registry</h2>
                                    <p className="text-[10px] font-bold text-gray-400 tracking-tight">Real-time system transaction log</p>
                                </div>
                            </div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                TOTAL ENTRIES: {tickets.length}
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                                        <th className="px-10 py-5">ID</th>
                                        <th className="px-8 py-5 text-center">Protocol</th>
                                        <th className="px-8 py-5">Origin</th>
                                        <th className="px-8 py-5 text-center">Status</th>
                                        <th className="px-8 py-5">Assignment</th>
                                        <th className="px-10 py-5 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {tickets.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="px-10 py-24 text-center">
                                                <div className="flex flex-col items-center">
                                                    <Ticket className="text-gray-100 mb-4" size={64} />
                                                    <p className="text-gray-400 font-black uppercase tracking-widest text-xs">Registry Empty</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        tickets.map((t) => (
                                            <tr key={t.id} className="hover:bg-gray-50/80 transition-all group">
                                                <td className="px-10 py-6">
                                                    <span className="font-black text-blue-600 text-xs bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                                                        #{t.ticket_number}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <span className="text-[10px] font-black text-gray-900 uppercase tracking-tighter bg-gray-100 px-2 py-1 rounded">
                                                        {t.type}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-[10px] border border-indigo-100">
                                                            {t.user_name?.charAt(0)}
                                                        </div>
                                                        <span className="text-xs font-black text-gray-900 truncate max-w-[120px]">{t.user_name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <span className={`inline-flex px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${t.status === 'open' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                            t.status === 'in-progress' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                                'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                        }`}>
                                                        {t.status}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <select
                                                        value={t.assigned_to || ''}
                                                        onChange={(e) => assignTicket(t.id, e.target.value)}
                                                        className="text-[10px] font-black uppercase tracking-widest text-gray-600 bg-white border border-gray-200 rounded-xl px-3 py-2 focus:ring-4 focus:ring-blue-100 outline-none transition-shadow cursor-pointer w-full"
                                                    >
                                                        <option value="">UNASSIGNED</option>
                                                        <option value="System">SYSTEM AUTO</option>
                                                        {approvedAgents.map(agent => (
                                                            <option key={agent.id} value={agent.name}>{agent.name.toUpperCase()}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <button
                                                        onClick={() => navigate(`/admin/tickets/${t.id}`)}
                                                        className="p-3 bg-gray-900 text-white hover:bg-blue-600 rounded-2xl transition-all shadow-xl hover:shadow-blue-200"
                                                    >
                                                        <ArrowUpRight size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Tactical Sidebar */}
                <div className="space-y-8">
                    {/* Operational Health */}
                    <div className="bg-gray-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-xl font-black tracking-tight mb-8 flex items-center gap-3">
                                <TrendingUp className="text-blue-500" />
                                Efficiency Metrics
                            </h3>

                            <div className="space-y-8">
                                {[
                                    { label: 'System Resolution Rate', val: 74, color: 'bg-emerald-500' },
                                    { label: 'Staff Utilization', val: 89, color: 'bg-blue-500' },
                                    { label: 'Infrastructure Uptime', val: 99.9, color: 'bg-indigo-500' }
                                ].map(metric => (
                                    <div key={metric.label}>
                                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                                            <span className="text-gray-500">{metric.label}</span>
                                            <span className="text-white">{metric.val}%</span>
                                        </div>
                                        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${metric.color} rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)]`}
                                                style={{ width: `${metric.val}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl"></div>
                    </div>

                    {/* Quick Access Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => navigate('/admin/users')}
                            className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:border-blue-600 transition-all text-left flex flex-col justify-between aspect-square group"
                        >
                            <Users size={24} className="text-gray-400 group-hover:text-blue-600 mb-2 transition-colors" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-900 leading-tight">Identity Management</p>
                        </button>
                        <button
                            onClick={() => navigate('/admin/agents')}
                            className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:border-indigo-600 transition-all text-left flex flex-col justify-between aspect-square group"
                        >
                            <Shield size={24} className="text-gray-400 group-hover:text-indigo-600 mb-2 transition-colors" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-900 leading-tight">Security & Staff</p>
                        </button>
                    </div>

                    {/* System Summary */}
                    <div className="bg-blue-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-blue-200">
                        <BarChart3 className="mb-6 opacity-50" size={32} />
                        <h4 className="text-2xl font-black tracking-tighter leading-none mb-2">Network Summary</h4>
                        <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest">Aggregate Registry Status</p>
                        <hr className="my-6 border-blue-500" />
                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-[10px] font-black opacity-50 uppercase tracking-widest">Active Tickets</p>
                                <p className="text-4xl font-black tracking-tighter">{tickets.filter(t => t.status !== 'closed').length}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black opacity-50 uppercase tracking-widest">Health Index</p>
                                <p className="text-xl font-black font-mono">OPTIMAL</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
