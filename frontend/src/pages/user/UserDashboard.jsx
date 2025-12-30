import React from 'react';
import { useTickets } from '../../context/TicketContext';
import { useAuth } from '../../context/AuthContext';
import TicketList from '../../components/TicketList';
import { Link } from 'react-router-dom';
import {
    Plus,
    Ticket,
    Clock,
    CheckCircle,
    MessageCircle,
    LifeBuoy,
    Compass,
    Sparkles,
    Layout
} from 'lucide-react';

const UserDashboard = () => {
    const { tickets, loading } = useTickets();
    const { user } = useAuth();

    // Filter tickets for current user
    const myTickets = tickets.filter(t => t.created_by === user.id);

    const stats = [
        {
            label: 'Active Tickets',
            val: myTickets.filter(t => t.status !== 'closed').length,
            icon: Clock,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50'
        },
        {
            label: 'Resolved',
            val: myTickets.filter(t => t.status === 'closed').length,
            icon: CheckCircle,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50'
        },
        {
            label: 'Total Requests',
            val: myTickets.length,
            icon: Ticket,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50'
        },
    ];

    if (loading && myTickets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-3xl border border-gray-100 p-10">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-100"></div>
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-indigo-600 absolute top-0 left-0"></div>
                </div>
                <p className="mt-8 text-gray-900 font-black uppercase tracking-widest text-[10px]">Portal Synchronization Active</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-10 py-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Elegant Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 relative overflow-hidden group">
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="text-amber-400" size={16} />
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Personal Service Portal</span>
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter mb-2">Welcome Back, {user?.name.split(' ')[0]}!</h1>
                    <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] opacity-60">Managing your active support requests and technical inquiries</p>
                </div>
                <div className="relative z-10">
                    <Link
                        to="/user/create"
                        className="group/btn flex items-center gap-4 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all shadow-2xl shadow-indigo-100 active:scale-95"
                    >
                        <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center group-hover/btn:rotate-90 transition-transform">
                            <Plus size={20} />
                        </div>
                        Open New Ticket
                    </Link>
                </div>
                {/* Decorative Elements */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
            </div>

            {/* Success Snapshot */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {stats.map((stat, idx) => (
                    <div key={idx} className={`${stat.bgColor} p-8 rounded-[2.5rem] border border-white shadow-sm hover:shadow-xl hover:shadow-gray-100 transition-all duration-500 relative group overflow-hidden`}>
                        <div className="flex items-center gap-6 relative z-10">
                            <div className={`p-5 rounded-2xl bg-white shadow-sm border border-gray-100 ${stat.color} group-hover:scale-110 transition-transform duration-500`}>
                                <stat.icon size={26} strokeWidth={2.5} />
                            </div>
                            <div>
                                <h3 className="text-4xl font-black text-gray-900 tracking-tighter">{stat.val}</h3>
                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest opacity-60 mt-1">{stat.label}</p>
                            </div>
                        </div>
                        <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-white opacity-20 blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>
                    </div>
                ))}
            </div>

            {/* Detailed Content Zone */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                {/* Tickets Table Wrapper */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-10 py-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/20">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                                    <Layout className="text-indigo-600" size={24} />
                                </div>
                                <div>
                                    <h2 className="font-black text-gray-900 uppercase tracking-widest text-sm">Ticket Registry</h2>
                                    <p className="text-[10px] font-bold text-gray-400 tracking-tight">Timeline of your service history</p>
                                </div>
                            </div>
                            <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-full uppercase tracking-widest">
                                {myTickets.length} ACTIVE ITEMS
                            </span>
                        </div>
                        <div className="p-4">
                            <TicketList tickets={myTickets} />
                        </div>
                    </div>
                </div>

                {/* Engagement Column */}
                <div className="space-y-8">
                    {/* Support Card */}
                    <div className="bg-gray-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-indigo-100 relative overflow-hidden group h-full">
                        <div className="relative z-10 flex flex-col h-full">
                            <LifeBuoy className="mb-6 text-indigo-400 group-hover:rotate-45 transition-transform duration-700" size={32} />
                            <h3 className="text-2xl font-black tracking-tight mb-4">Elite Support Channel</h3>
                            <p className="text-gray-400 text-sm font-medium leading-relaxed mb-10">Your dedicated team of experts is on standby 24/7 to ensure your technical success.</p>

                            <div className="mt-auto space-y-4">
                                <div className="flex items-center gap-4 bg-gray-800/50 p-4 rounded-2xl border border-gray-800">
                                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-300 italic">Response time avg: &lt; 2h</span>
                                </div>
                                <button className="w-full bg-gray-800 hover:bg-indigo-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all">
                                    Knowledge Base
                                </button>
                            </div>
                        </div>
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl"></div>
                    </div>

                    {/* Quick Link Card */}
                    <div className="bg-indigo-600 rounded-[3rem] p-10 text-white group cursor-pointer hover:shadow-2xl hover:shadow-indigo-200 transition-all duration-500 overflow-hidden relative">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
                                <Compass className="text-white" size={24} />
                            </div>
                            <h4 className="text-xl font-black tracking-tight mb-2 italic">Product Roadmap</h4>
                            <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest">See what's coming next</p>
                        </div>
                        <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
