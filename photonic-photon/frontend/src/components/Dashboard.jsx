import React, { useState, useEffect } from 'react';
import api from '../api';
import { Users, Calendar, Banknote, Building2, AlertCircle } from 'lucide-react';

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [month, setMonth] = useState('');
    const [loading, setLoading] = useState(true);
    const [exportError, setExportError] = useState('');

    const fetchStats = async (selectedMonth) => {
        setLoading(true);
        try {
            const query = selectedMonth ? `?month=${selectedMonth}` : '';
            const res = await api.get(`/dashboard${query}`);
            setStats(res.data);
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        setExportError('');
        try {
            const query = month ? `?month=${month}` : '';
            const response = await api.get(`/reports/export${query}`, {
                responseType: 'blob'
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `reports_${month || 'all'}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            if (error.response?.status === 404) {
                setExportError('No data found for the selected month to export.');
            } else {
                setExportError('Failed to export data. Please try again.');
            }
            // Auto hide after 3 seconds
            setTimeout(() => setExportError(''), 3000);
        }
    };

    useEffect(() => {
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        setMonth(currentMonth);
        fetchStats(currentMonth);
    }, []);

    const handleMonthChange = (e) => {
        setMonth(e.target.value);
        fetchStats(e.target.value);
    };

    const StatCard = ({ icon: Icon, title, value, color }) => (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded-full">{title.toUpperCase()}</span>
            </div>
            <h3 className="text-3xl font-bold text-slate-900">{value?.toLocaleString() || 0}</h3>
            <p className="text-slate-500 text-sm mt-1">{title}</p>
        </div>
    );

    return (
        <div className="space-y-8 relative">
            {exportError && (
                <div className="fixed top-24 right-4 bg-red-50 text-red-800 px-4 py-3 rounded-lg shadow-lg border border-red-200 flex items-center animate-bounce z-50">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    {exportError}
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
                    <p className="text-slate-500 mt-1">Overview of impact metrics and reporting activity.</p>
                </div>

                <div className="flex items-center bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm">
                    <span className="text-sm text-slate-500 mr-3">Filter by Month:</span>
                    <input
                        type="month"
                        value={month}
                        onChange={handleMonthChange}
                        className="border-none focus:ring-0 text-sm font-medium text-slate-900 bg-transparent p-0"
                    />
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-40 bg-slate-200 rounded-xl"></div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        icon={Building2}
                        title="NGOs Reporting"
                        value={stats?.total_ngos}
                        color="bg-purple-500"
                    />
                    <StatCard
                        icon={Users}
                        title="People Helped"
                        value={stats?.total_people_helped}
                        color="bg-blue-500"
                    />
                    <StatCard
                        icon={Calendar}
                        title="Events Conducted"
                        value={stats?.total_events_conducted}
                        color="bg-orange-500"
                    />
                    <StatCard
                        icon={Banknote}
                        title="Funds Utilized (₹)"
                        value={stats?.total_funds_utilized}
                        color="bg-green-500"
                    />
                </div>
            )}

            {/* Export Section */}
            <div className="mt-8 bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white text-center">
                <h3 className="text-xl font-semibold mb-2">Want deeper insights?</h3>
                <p className="text-slate-300 mb-6">Download detailed CSV export for further analysis.</p>
                <button
                    onClick={handleExport}
                    className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-lg font-medium transition-colors border border-white/20"
                >
                    Export Data (CSV)
                </button>
            </div>
        </div>
    );
}
