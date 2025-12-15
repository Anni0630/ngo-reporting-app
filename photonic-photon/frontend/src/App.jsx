import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { LayoutDashboard, Upload, FilePlus } from 'lucide-react'
import ReportForm from './components/ReportForm'
import BulkUpload from './components/BulkUpload'
import Dashboard from './components/Dashboard'

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
                <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between h-16">
                            <div className="flex items-center">
                                <Link to="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                    ImpactTracker
                                </Link>
                                <div className="ml-10 flex items-baseline space-x-4">
                                    <Link to="/" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors">
                                        <FilePlus className="w-4 h-4 mr-2" />
                                        Submit Report
                                    </Link>
                                    <Link to="/upload" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors">
                                        <Upload className="w-4 h-4 mr-2" />
                                        Bulk Upload
                                    </Link>
                                    <Link to="/dashboard" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors">
                                        <LayoutDashboard className="w-4 h-4 mr-2" />
                                        Dashboard
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </nav>

                <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <Routes>
                        <Route path="/" element={<ReportForm />} />
                        <Route path="/upload" element={<BulkUpload />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                    </Routes>
                </main>
            </div>
        </Router>
    )
}

export default App
