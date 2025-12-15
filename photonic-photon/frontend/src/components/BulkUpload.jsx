import React, { useState, useEffect } from 'react';
import api from '../api';
import { Upload, FileText, Check, AlertTriangle, Loader2 } from 'lucide-react';

export default function BulkUpload() {
    const [file, setFile] = useState(null);
    const [jobId, setJobId] = useState(null);
    const [jobStatus, setJobStatus] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
            setError('');
            setJobId(null);
            setJobStatus(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        setError('');

        try {
            const res = await api.post('/reports/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setJobId(res.data.job_id);
            pollStatus(res.data.job_id);
        } catch (err) {
            setError('Upload failed. Please try again.');
            setUploading(false);
        }
    };

    const pollStatus = (id) => {
        const interval = setInterval(async () => {
            try {
                const res = await api.get(`/job-status/${id}`);
                setJobStatus(res.data);

                if (res.data.status === 'completed' || res.data.status === 'failed') {
                    clearInterval(interval);
                    setUploading(false);
                }
            } catch (err) {
                console.error("Polling error", err);
                clearInterval(interval);
                setUploading(false);
            }
        }, 1000);
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center">
                        <Upload className="w-6 h-6 mr-3 text-blue-600" />
                        Bulk Upload Reports
                    </h2>
                    <div className="flex justify-between items-center mt-2">
                        <p className="text-slate-500">Upload a CSV file containing multiple monthly reports.</p>
                        <a
                            href="/sample.csv"
                            download
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center hover:underline"
                        >
                            <FileText className="w-4 h-4 mr-1" />
                            Download Sample CSV
                        </a>
                    </div>
                </div>

                <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors bg-slate-50 cursor-pointer relative"
                    onClick={() => document.getElementById('fileInput').click()}
                >
                    <input
                        type="file"
                        id="fileInput"
                        accept=".csv"
                        className="hidden"
                        onChange={handleFileChange}
                    />

                    {file ? (
                        <div className="flex flex-col items-center">
                            <FileText className="w-12 h-12 text-blue-600 mb-4" />
                            <p className="text-lg font-medium text-slate-900">{file.name}</p>
                            <p className="text-sm text-slate-500 mt-1">{(file.size / 1024).toFixed(2)} KB</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                            <Upload className="w-12 h-12 text-slate-400 mb-4" />
                            <p className="text-lg font-medium text-slate-900">Click to select a CSV file</p>
                            <p className="text-sm text-slate-500 mt-1">or drag and drop here</p>
                        </div>
                    )}
                </div>

                {error && (
                    <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-lg flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-2" />
                        {error}
                    </div>
                )}

                {file && !jobId && (
                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={handleUpload}
                            disabled={uploading}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors flex items-center"
                        >
                            {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Start Upload
                        </button>
                    </div>
                )}

                {jobStatus && (
                    <div className="mt-8 border-t border-slate-100 pt-8">
                        <h3 className="text-lg font-medium text-slate-900 mb-4">Processing Status</h3>

                        <div className="bg-slate-50 rounded-lg p-6">
                            <div className="flex justify-between items-center mb-2">
                                <span className={`capitalize font-medium ${jobStatus.status === 'completed' ? 'text-green-600' :
                                    jobStatus.status === 'failed' ? 'text-red-600' : 'text-blue-600'
                                    }`}>
                                    {jobStatus.status}
                                </span>
                                <span className="text-slate-500 text-sm">
                                    {jobStatus.progress} / {jobStatus.total_rows} rows
                                </span>
                            </div>

                            <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                                <div
                                    className={`h-2.5 rounded-full transition-all duration-500 ${jobStatus.status === 'failed' ? 'bg-red-500' : 'bg-blue-600'
                                        }`}
                                    style={{ width: `${jobStatus.total_rows > 0 ? (jobStatus.progress / jobStatus.total_rows) * 100 : 0}%` }}
                                ></div>
                            </div>

                            {jobStatus.errors && (
                                <div className="mt-4 p-4 bg-red-50 text-red-800 text-sm rounded border border-red-200">
                                    <strong className="block mb-2 font-semibold">Validation Errors:</strong>
                                    {(() => {
                                        try {
                                            const parsed = JSON.parse(jobStatus.errors);
                                            if (Array.isArray(parsed)) {
                                                return (
                                                    <ul className="list-disc pl-5 space-y-1">
                                                        {parsed.map((err, i) => (
                                                            <li key={i}>{err}</li>
                                                        ))}
                                                    </ul>
                                                );
                                            }
                                        } catch (e) {
                                            // Fallback for plain text
                                        }
                                        return <div className="font-mono whitespace-pre-wrap">{jobStatus.errors}</div>;
                                    })()}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
