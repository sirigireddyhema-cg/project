import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

import { useAuth } from './AuthContext';

const TicketContext = createContext();

export const useTickets = () => useContext(TicketContext);

export const TicketProvider = ({ children }) => {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchTickets = async () => {
        // If no user, clear tickets and don't fetch
        if (!user) {
            setTickets([]);
            return;
        }

        try {
            setLoading(true);
            const data = await api.getTickets();
            console.log(`[TicketContext] Fetched ${data.length} tickets for ${user.role} ${user.name}`);
            setTickets(data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
            // On 401/403, we might want to clear tickets
            if (error.message?.includes('401') || error.message?.includes('403')) {
                setTickets([]);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, [user]); // Re-fetch whenever user changes (login/logout)

    const createTicket = async (ticketData) => {
        try {
            const newTicket = await api.createTicket(ticketData);
            setTickets(prev => [newTicket, ...prev]);
            return newTicket;
        } catch (error) {
            throw error;
        }
    };

    const updateTicketStatus = async (id, status) => {
        try {
            const updated = await api.updateTicket(id, { status });
            setTickets(prev => prev.map(t => t.id === id ? updated : t));
        } catch (error) {
            throw error;
        }
    };

    const assignTicket = async (id, agentId) => {
        try {
            const updated = await api.updateTicket(id, { assigned_to: agentId });
            setTickets(prev => prev.map(t => t.id === id ? updated : t));
        } catch (error) {
            throw error;
        }
    };

    const addComment = (ticketId, comment) => {
        // Comments are handled via WebSocket in real-time
        // This is just for local state update if needed
        console.log('Comment added:', ticketId, comment);
    };

    return (
        <TicketContext.Provider value={{
            tickets,
            loading,
            createTicket,
            updateTicketStatus,
            assignTicket,
            addComment,
            fetchTickets
        }}>
            {children}
        </TicketContext.Provider>
    );
};
