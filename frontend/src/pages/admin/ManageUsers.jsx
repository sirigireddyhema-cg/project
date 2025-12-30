import React, { useState, useEffect } from 'react';
import { Users, Trash2, UserPlus, Shield, UserCheck } from 'lucide-react';
import api from '../../services/api';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const data = await api.getUsers();
            setUsers(data);
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user? Permanent action.')) {
            try {
                await api.deleteUser(userId);
                await loadUsers();
            } catch (error) {
                alert('Error deleting user: ' + error.message);
            }
        }
    };

    const regularUsers = users.filter(u => u.role === 'user');
    const agents = users.filter(u => u.role === 'agent');
    const admins = users.filter(u => u.role === 'admin');

    if (loading) {
        return <div className="text-center py-12 text-gray-400 font-medium">Synchronizing system registry...</div>;
    }

    const stats = [
        { label: 'Registered Clients', value: regularUsers.length, icon: UserPlus, color: 'text-blue-600', bgColor: 'bg-blue-50' },
        { label: 'Authorized Agents', value: agents.length, icon: UserCheck, color: 'text-green-600', bgColor: 'bg-green-50' },
        { label: 'System Admins', value: admins.length, icon: Shield, color: 'text-purple-600', bgColor: 'bg-purple-50' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">User Directory</h1>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, idx) => (
                    <div key={idx} className={`${stat.bgColor} border border-transparent rounded-2xl p-6 shadow-sm`}>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white rounded-xl shadow-sm">
                                <stat.icon className={`w-8 h-8 ${stat.color}`} />
                            </div>
                            <div>
                                <p className={`text-sm font-bold uppercase tracking-wider opacity-60 ${stat.color}`}>{stat.label}</p>
                                <h3 className="text-3xl font-black text-gray-900 tracking-tighter">{stat.value}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Users master table */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 bg-gray-50 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">Global Account Registry</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-100">
                                <th className="px-8 py-5">Identifer</th>
                                <th className="px-8 py-5">Contact Entity</th>
                                <th className="px-8 py-5">Access Level</th>
                                <th className="px-8 py-5">Security Status</th>
                                <th className="px-8 py-5 text-right">Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.map(u => (
                                <tr key={u.id} className="hover:bg-blue-50/20 transition-colors group">
                                    <td className="px-8 py-5">
                                        <span className="text-xs font-mono font-bold text-gray-400">ID_{u.id.toString().zfill(3)}</span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div>
                                            <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{u.name}</p>
                                            <p className="text-xs text-gray-500 font-medium">{u.email}</p>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`inline-flex px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                                u.role === 'agent' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                                    'bg-green-100 text-green-700 border-green-200'
                                            }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${u.is_approved ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
                                            <span className={`text-[11px] font-bold uppercase tracking-wider ${u.is_approved ? 'text-green-600' : 'text-yellow-600'}`}>
                                                {u.is_approved ? 'Verified' : 'Pending Review'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        {u.role !== 'admin' && (
                                            <button
                                                onClick={() => handleDeleteUser(u.id)}
                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                                title="Revoke and Delete Account"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// Polyfill for zfill
String.prototype.zfill = function (size) {
    var s = this;
    while (s.length < (size || 2)) { s = "0" + s; }
    return s;
};

export default ManageUsers;
