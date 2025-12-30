import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in by verifying token
        const token = localStorage.getItem('token');
        if (token) {
            api.getCurrentUser()
                .then(userData => {
                    setUser(userData);
                    setLoading(false);
                })
                .catch((err) => {
                    console.error('[Auth] Verification failed:', err);
                    // Only clear token if it's an auth error (not a network error)
                    if (err.message && (err.message.includes('401') || err.message.includes('credentials') || err.message.includes('Unauthorized'))) {
                        console.warn('[Auth] Invalid session - clearing token');
                        localStorage.removeItem('token');
                        setUser(null);
                    }
                    setLoading(false);
                });
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        try {
            await api.login(email, password);
            const userData = await api.getCurrentUser();
            setUser(userData);
            return userData;
        } catch (error) {
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            await api.register(userData);
            return { success: true };
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        api.logout();
        setUser(null);
    };

    const approveAgent = async (agentId) => {
        try {
            await api.approveUser(agentId);
        } catch (error) {
            throw error;
        }
    };

    const getPendingAgents = async () => {
        try {
            return await api.getPendingAgents();
        } catch (error) {
            return [];
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, approveAgent, getPendingAgents }}>
            {loading ? (
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : children}
        </AuthContext.Provider>
    );
};
