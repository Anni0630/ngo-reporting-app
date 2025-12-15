import React, { useState } from 'react';
import api from '../api';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';

export default function ReportForm() {
    const [formData, setFormData] = useState({
        ngo_id: '',
        month: '',
        people_helped: '',
        events_conducted: '',
        funds_utilized: ''
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            await api.post('/report', formData);
            setStatus({ type: 'success', message: 'Report submitted successfully!' });
            setFormData({ ngo_id: '', month: '', people_helped: '', events_conducted: '', funds_utilized: '' });
        } catch (error) {
            setStatus({ type: 'error', message: error.response?.data?.error || 'Failed to submit report' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">Submit Monthly Report</h2>
                    <p className="text-slate-500 mt-2">Enter your impact data for the selected month.</p>
                </div>

                {status.message && (
                    <div className={`p-4 rounded-lg mb-6 flex items-center ${status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                        }`}>
                        {status.type === 'success' ? <CheckCircle className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
                        {status.message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">NGO ID</label>
                            <input
                                required
                                name="ngo_id"
                                value={formData.ngo_id}
                                onChange={handleChange}
                                placeholder="e.g. NGO-123"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Month</label>
                            <input
                                required
                                type="month"
                                name="month"
                                value={formData.month}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">People Helped</label>
                            <input
                                required
                                type="number"
                                min="0"
                                name="people_helped"
                                value={formData.people_helped}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Events</label>
                            <input
                                required
                                type="number"
                                min="0"
                                name="events_conducted"
                                value={formData.events_conducted}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Funds (₹)</label>
                            <input
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                name="funds_utilized"
                                value={formData.funds_utilized}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-5 h-5" />
                                    <span>Submit Report</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
