import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, XCircle } from 'lucide-react';
import { apiService } from '../api';

const ConnectForm = ({ onConnect }) => {
    const [roleArn, setRoleArn] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            // Basic validation
            if (!roleArn.startsWith('arn:aws:iam::')) {
                throw new Error('Invalid ARN format. Must start with arn:aws:iam::');
            }
            const result = await apiService.connectAccount(roleArn);
            onConnect(roleArn); // Notify parent
        } catch (err) {
            setError(err.message || 'Failed to connect');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-slate-800 rounded-xl shadow-lg border border-slate-700">
            <div className="flex items-center space-x-3 mb-6">
                <div className="p-3 bg-indigo-500/20 rounded-lg">
                    <ShieldCheck className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Connect AWS Account</h2>
                    <p className="text-slate-400 text-sm">Read-only access via IAM Role</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                        IAM Role ARN
                    </label>
                    <input
                        type="text"
                        value={roleArn}
                        onChange={(e) => setRoleArn(e.target.value)}
                        placeholder="arn:aws:iam::123456789012:role/NovaReader"
                        className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-600"
                        required
                    />
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center space-x-2 text-red-400 text-sm">
                        <XCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                    ) : (
                        <>
                            <span>Connect Account</span>
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default ConnectForm;
