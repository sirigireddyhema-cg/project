import React, { useState } from 'react';
import { useTickets } from '../../context/TicketContext';
import { useNavigate } from 'react-router-dom';

const CreateTicket = () => {
    const { createTicket } = useTickets();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        type: 'Hardware Issues',
        description: '',
        project_name: '',
    });

    const ticketTypes = [
        'Hardware Issues',
        'Software Installation & Updates',
        'Network Connectivity',
        'Access & Permissions'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createTicket(formData);
            navigate('/user');
        } catch (error) {
            console.error('Ticket creation error:', error);
            const errorMessage = error.message || error.toString() || 'Unknown error occurred';
            alert('Error creating ticket: ' + errorMessage);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <h1 className="text-2xl font-bold mb-6 text-gray-900">Create New Ticket</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                        required
                        className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                        {ticketTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                    <input
                        type="text"
                        required
                        className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Enter project name"
                        value={formData.project_name}
                        onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                        required
                        rows={5}
                        className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Describe your issue in detail..."
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>

                <div className="flex gap-4 pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/user')}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Submit Ticket
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateTicket;
