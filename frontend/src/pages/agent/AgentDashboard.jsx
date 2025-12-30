import React, { useState } from 'react';
import { useTickets } from '../../context/TicketContext';
import TicketList from '../../components/TicketList';
import {
    Clock,
    CheckCircle,
    MessageSquare,
    AlertCircle,
    BarChart3,
    TrendingUp,
    Filter,
    ArrowRight
} from 'lucide-react';

const AgentDashboard = () => {
    const { tickets, loading } = useTickets();
    const [activeFilter, setActiveFilter] = useState('all');

    // Filtered tickets based on simple status selection
    const filteredTickets = activeFilter === 'all'
        ? tickets
        : tickets.filter(t => t.status === activeFilter);

    // Dynamic Stats Calculation
    const stats = [
        {
            label: 'Total Active',
            count: tickets.filter(t => t.status !== 'closed').length,
            icon: BarChart3,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            trend: 'Directly Assigned'
        },
        {
            label: 'Urgent Ops',
            count: tickets.filter(t => t.type === 'Hardware' && t.status === 'open').length,
            icon: AlertCircle,
            color: 'text-rose-600',
            bgColor: 'bg-rose-50',
            trend: 'Critical Need'
        },
        {
            label: 'In Progress',
            count: tickets.filter(t => t.status === 'in-progress').length,
            icon: TrendingUp,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50',
            trend: 'Active Comms'
        },
        {
            label: 'Resolved',
            count: tickets.filter(t => t.status === 'closed').length,
            icon: CheckCircle,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50',
            trend: 'Completed'
        },
    ];

    if (loading && tickets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-3xl border border-gray-100 shadow-sm">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-100"></div>
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600 absolute top-0 left-0"></div>
                </div>
                <p className="mt-6 text-gray-900 font-black uppercase tracking-widest text-xs">Syncing Support Data</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-10 py-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Support Commander</h1>
                    <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] mt-1">Analytics & Assignment Hub • Agent Control Panel</p>
                </div>
                <div className="flex gap-2">
                    {['all', 'open', 'in-progress', 'closed'].map(filter => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeFilter === filter
                                    ? 'bg-gray-900 text-white shadow-xl shadow-gray-200 ring-2 ring-gray-900 ring-offset-2'
                                    : 'bg-white text-gray-400 hover:bg-gray-50 border border-gray-100'
                                }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* Performance Snapshot */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="group bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 hover:border-blue-100 hover:shadow-2xl hover:shadow-blue-50 transition-all duration-500 relative overflow-hidden">
                        <div className="flex items-start justify-between">
                            <div className={`${stat.bgColor} ${stat.color} p-4 rounded-2xl group-hover:scale-110 transition-transform duration-500`}>
                                <stat.icon size={24} strokeWidth={2.5} />
                            </div>
                            <div className="text-right">
                                <span className={`text-[10px] font-black uppercase tracking-tighter px-2 py-1 rounded-md ${stat.bgColor} ${stat.color}`}>
                                    {stat.trend}
                                </span>
                            </div>
                        </div>
                        <div className="mt-8">
                            <h3 className="text-5xl font-black text-gray-900 tracking-tighter mb-1">{stat.count}</h3>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{stat.label}</p>
                        </div>
                        {/* Abstract Background Element */}
                        <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full ${stat.bgColor} opacity-0 group-hover:opacity-20 transition-opacity blur-2xl`}></div>
                    </div>
                ))}
            </div>

            {/* Main Operations Area */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                {/* Tickets Table */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-10 py-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                                    <MessageSquare className="text-white" size={20} />
                                </div>
                                <div>
                                    <h2 className="font-black text-gray-900 uppercase tracking-widest text-sm">Mission critical Queue</h2>
                                    <p className="text-[10px] font-bold text-gray-400 tracking-tight">Active Response Required</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-2xl border border-gray-100 text-xs font-black text-gray-500">
                                <Filter size={14} />
                                {filteredTickets.length} ITEMS FOUND
                            </div>
                        </div>
                        <div className="p-4">
                            <TicketList tickets={filteredTickets} />
                        </div>
                    </div>
                </div>

                {/* Sidebar Analytics/Activity */}
                <div className="space-y-8">
                    {/* Resolution Trend */}
                    <div className="bg-gray-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-blue-100 relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-xl font-black tracking-tight mb-2">Operational Insight</h3>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-8">Performance Metrics</p>

                            <div className="space-y-6">
                                {[
                                    { label: 'Hardware Efficiency', val: 85, color: 'bg-blue-500' },
                                    { label: 'Response Accuracy', val: 92, color: 'bg-purple-500' },
                                    { label: 'SLA Adherence', val: 78, color: 'bg-emerald-500' }
                                ].map(metric => (
                                    <div key={metric.label}>
                                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
                                            <span className="text-gray-400">{metric.label}</span>
                                            <span className="text-white">{metric.val}%</span>
                                        </div>
                                        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${metric.color} rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(59,130,246,0.5)]`}
                                                style={{ width: `${metric.val}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {/* Decorative background circle */}
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-600/20 rounded-full blur-3xl"></div>
                    </div>

                    {/* Quick Access Actions */}
                    <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm group cursor-pointer hover:border-blue-600 transition-all duration-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-black text-gray-900 uppercase tracking-widest text-[10px] mb-1">Knowledge Base</h4>
                                <p className="text-xl font-black text-gray-900">Support Docs</p>
                            </div>
                            <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                <ArrowRight size={20} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AgentDashboard;
