import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Send, AlertCircle, CheckCircle, Wifi, WifiOff } from 'lucide-react';
import api from '../services/api';

const TicketPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [ticket, setTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [ws, setWs] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const messagesEndRef = useRef(null);
    const wsRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const connectWS = () => {
        if (wsRef.current) {
            wsRef.current.close();
        }

        console.log(`[Chat] Attempting to connect to ticket ${id}...`);
        const websocket = api.connectToTicketChat(id, (message) => {
            setMessages(prev => {
                // Prevent duplicate messages if WS and polling overlap
                if (prev.some(m => m.id === message.id)) return prev;
                return [...prev, message];
            });
        });

        websocket.onopen = () => {
            console.log(`[Chat] WebSocket Connected for ticket ${id}`);
            setIsConnected(true);
        };

        websocket.onclose = () => {
            console.log(`[Chat] WebSocket Disconnected for ticket ${id}`);
            setIsConnected(false);
            // Attempt to reconnect after 3 seconds
            setTimeout(() => {
                if (ticket) connectWS();
            }, 3000);
        };

        websocket.onerror = (err) => {
            console.error(`[Chat] WebSocket Error:`, err);
            setIsConnected(false);
        };

        wsRef.current = websocket;
        setWs(websocket);
    };

    useEffect(() => {
        const loadInitialData = async () => {
            setLoading(true);
            setError(null);
            try {
                console.log(`[TicketPage] Fetching ticket ${id}...`);
                const ticketData = await api.getTicket(id);
                setTicket(ticketData);

                console.log(`[TicketPage] Fetching messages for ticket ${id}...`);
                const messageData = await api.getTicketMessages(id);
                setMessages(messageData);

                connectWS();
            } catch (err) {
                console.error('[TicketPage] Load Error:', err);
                setError(err.message || 'Failed to sync with support servers.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadInitialData();
        }

        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, [id]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (newMessage.trim()) {
            if (ws && isConnected) {
                api.sendMessage(ws, newMessage);
                setNewMessage('');
            } else {
                console.error('[Chat] Cannot send: WebSocket not connected');
                alert('Connection lost. Waiting for automatic reconnection...');
            }
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        try {
            const date = new Date(timestamp);
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } catch (e) {
            return '';
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600 font-medium">Establishing secure connection...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto text-center py-12 px-4">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Sync Error</h2>
                <p className="text-gray-600 mb-6">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Retry Connection
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-400 hover:text-gray-900 mb-4 group transition-colors font-bold text-sm uppercase tracking-widest"
                >
                    <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                    Exit Chat
                </button>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">{ticket?.type}</span>
                            <h1 className="text-xl font-black text-gray-900">{ticket?.ticket_number}</h1>
                        </div>
                        <p className="text-gray-500 text-xs font-medium">Issue: <span className="text-gray-800">{ticket?.project_name}</span> • Created by {ticket?.user_name}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`px-4 py-1.5 text-[10px] font-black rounded-full uppercase tracking-widest border ${ticket?.status === 'open' ? 'bg-green-50 text-green-700 border-green-100' :
                            ticket?.status === 'in-progress' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' :
                                'bg-gray-50 text-gray-700 border-gray-100'
                            }`}>
                            {ticket?.status}
                        </span>
                    </div>
                </div>
            </div>

            {/* Chat Box */}
            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col min-h-[600px] max-h-[800px]">
                <div className="px-8 py-5 bg-gray-900 text-white border-b border-gray-800 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isConnected ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                            {isConnected ? <Wifi className="text-green-500" size={20} /> : <WifiOff className="text-red-500" size={20} />}
                        </div>
                        <div>
                            <h2 className="font-black text-sm uppercase tracking-widest">Support Line</h2>
                            <p className={`text-[10px] font-bold ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
                                {isConnected ? (user.role === 'admin' ? 'READ-ONLY ACCESS' : 'SECURE CHANNEL ACTIVE') : 'RECONNECTING...'}
                            </p>
                        </div>
                    </div>
                    {user.role === 'admin' && (
                        <div className="bg-amber-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-amber-500/20">
                            Auditor Mode
                        </div>
                    )}
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gray-50/30">
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-300 space-y-4">
                            <AlertCircle className="w-12 h-12 opacity-20" />
                            <p className="font-bold text-sm uppercase tracking-widest">Awaiting Messages</p>
                        </div>
                    ) : (
                        messages.map((message) => {
                            const isCurrentUser = message.user_id === user.id;
                            const isSystem = message.is_system;

                            return (
                                <div
                                    key={message.id}
                                    className={`flex ${isCurrentUser && !isSystem ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[85%] ${isSystem ? 'bg-purple-600 text-white' :
                                        isCurrentUser ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-800'
                                        } rounded-2xl px-5 py-3 shadow-lg relative group`}>
                                        <div className="flex items-center gap-3 mb-1 opacity-80">
                                            <span className={`text-[9px] font-black uppercase tracking-tighter ${message.user_role === 'agent' ? 'text-blue-200' :
                                                message.user_role === 'user' ? 'text-gray-400' : ''
                                                }`}>
                                                {isSystem ? 'SYSTEM AUTO-RESPONSE' : `${(message.user_role || 'User').charAt(0).toUpperCase() + (message.user_role || 'user').slice(1)}: ${message.user_name || 'Anonymous'}`}
                                            </span>
                                            <span className="text-[9px] font-bold opacity-40">
                                                {formatTime(message.timestamp)}
                                            </span>
                                        </div>
                                        <p className="text-[14px] leading-relaxed font-medium">
                                            {message.text}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Message Input Area */}
                <form onSubmit={handleSendMessage} className="p-6 bg-white border-t border-gray-100">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder={user.role === 'admin' ? "Viewing as Administrator (Messaging Disabled)" : (isConnected ? "Send a message..." : "Waiting for connection...")}
                            disabled={!isConnected || user.role === 'admin'}
                            className="flex-1 px-5 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all outline-none font-medium text-sm"
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim() || !isConnected || user.role === 'admin'}
                            className="px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200 disabled:opacity-50 disabled:shadow-none transition-all flex items-center gap-2 font-black text-xs uppercase tracking-widest"
                        >
                            <Send size={16} />
                            Send
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TicketPage;
