const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:80';
const WS_URL = import.meta.env.VITE_WS_URL || 'ws://127.0.0.1:80';

class ApiService {
    constructor() {
        this.baseURL = API_URL;
        this.wsURL = WS_URL;
    }

    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        console.log(`[API] Requesting ${endpoint} | Token: ${token ? 'YES' : 'NO'}`);

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const url = `${this.baseURL}${endpoint}`;
        const response = await fetch(url, {
            ...options,
            headers,
        });

        if (response.status === 401) {
            console.error('Unauthorized request. Token might be expired or invalid.');
            // Don't clear token here, let AuthContext handle it if it fails me endpoint
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
            throw new Error(error.detail || 'Request failed');
        }

        return response.json();
    }

    // Auth endpoints
    async register(userData) {
        return this.request('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    async login(email, password) {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const response = await fetch(`${this.baseURL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Login failed' }));
            throw new Error(error.detail || 'Login failed');
        }

        const data = await response.json();
        localStorage.setItem('token', data.access_token);
        return data;
    }

    async getCurrentUser() {
        return this.request('/api/auth/me');
    }

    // Ticket endpoints
    async getTickets() {
        return this.request('/api/tickets/');
    }

    async createTicket(ticketData) {
        return this.request('/api/tickets/', {
            method: 'POST',
            body: JSON.stringify(ticketData),
        });
    }

    async getTicket(ticketId) {
        return this.request(`/api/tickets/${ticketId}`);
    }

    async updateTicket(ticketId, updates) {
        return this.request(`/api/tickets/${ticketId}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
        });
    }

    async getTicketMessages(ticketId) {
        return this.request(`/api/tickets/${ticketId}/messages`);
    }

    // User endpoints
    async getUsers() {
        return this.request('/api/users/');
    }

    async deleteUser(userId) {
        return this.request(`/api/users/${userId}`, {
            method: 'DELETE',
        });
    }

    async approveUser(userId) {
        return this.request(`/api/users/${userId}/approve`, {
            method: 'PUT',
        });
    }

    async getPendingAgents() {
        return this.request('/api/users/pending-agents');
    }

    // WebSocket connection
    connectToTicketChat(ticketId, onMessage) {
        const token = localStorage.getItem('token');
        if (!token) {
            console.error('Cant connect to WebSocket: Token missing');
        }

        const ws = new WebSocket(`${this.wsURL}/ws/ticket/${ticketId}?token=${token}`);

        ws.onopen = () => {
            console.log(`WebSocket connected for ticket ${ticketId}`);
        };

        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            onMessage(message);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        ws.onclose = () => {
            console.log(`WebSocket closed for ticket ${ticketId}`);
        };

        return ws;
    }

    sendMessage(ws, text) {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ text }));
        }
    }

    logout() {
        localStorage.removeItem('token');
    }
}

export default new ApiService();
