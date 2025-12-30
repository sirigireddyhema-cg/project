import React, { useState } from 'react';
import { useTickets } from '../../context/TicketContext';
import TicketList from '../../components/TicketList';
import { Filter } from 'lucide-react';

const AllTickets = () => {
    const { tickets } = useTickets();
    const [filters, setFilters] = useState({
        status: 'all',
        type: 'all',
        assignedTo: 'all'
    });

    // Get unique values for filters
    const types = ['all', ...new Set(tickets.map(t => t.type))];
    const assignees = ['all', 'System', 'Agent', 'Unassigned'];

    // Apply filters
    const filteredTickets = tickets.filter(ticket => {
        if (filters.status !== 'all' && ticket.status !== filters.status) return false;
        if (filters.type !== 'all' && ticket.type !== filters.type) return false;
        if (filters.assignedTo !== 'all') {
            if (filters.assignedTo === 'Unassigned' && ticket.assigned_to) return false;
            if (filters.assignedTo !== 'Unassigned' && ticket.assigned_to !== filters.assignedTo) return false;
        }
        return true;
    });

    return (
        <div>
            <h1 className="text-2xl font-bold mb-8 text-gray-800">All Tickets</h1>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex items-center gap-2 mb-4">
                    <Filter className="w-5 h-5 text-gray-600" />
                    <h2 className="font-semibold text-gray-700">Filters</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="open">Open</option>
                            <option value="in-progress">In Progress</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        >
                            {types.map(type => (
                                <option key={type} value={type}>
                                    {type === 'all' ? 'All Types' : type}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Assigned To</label>
                        <select
                            value={filters.assignedTo}
                            onChange={(e) => setFilters({ ...filters, assignedTo: e.target.value })}
                            className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        >
                            {assignees.map(assignee => (
                                <option key={assignee} value={assignee}>
                                    {assignee === 'all' ? 'All Assignees' : assignee}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="mt-4 text-sm text-gray-600">
                    Showing {filteredTickets.length} of {tickets.length} tickets
                </div>
            </div>

            <TicketList tickets={filteredTickets} />
        </div>
    );
};

export default AllTickets;
