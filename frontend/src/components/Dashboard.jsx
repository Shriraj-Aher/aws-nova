import React from 'react';
import { DollarSign, Server, Database, TrendingUp, Layers } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, color }) => (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-white">{value}</h3>
            </div>
            <div className={`p-2 rounded-lg ${color}`}>
                <Icon className="w-5 h-5 text-white" />
            </div>
        </div>
        {subtext && <p className="mt-2 text-xs text-slate-500">{subtext}</p>}
    </div>
);

const Dashboard = ({ data }) => {
    if (!data) return null;

    const { cost, resources } = data;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Monthly Cost"
                    value={`$${cost.total}`}
                    subtext="Unblended cost (current month)"
                    icon={DollarSign}
                    color="bg-emerald-500/20 text-emerald-400"
                />
                <StatCard
                    title="EC2 Instances"
                    value={resources.ec2Count}
                    subtext="Running instances"
                    icon={Server}
                    color="bg-blue-500/20 text-blue-400"
                />
                <StatCard
                    title="RDS Databases"
                    value={resources.rdsCount}
                    subtext="Active DB instances"
                    icon={Database}
                    color="bg-orange-500/20 text-orange-400"
                />
                <StatCard
                    title="Top Spender"
                    value={cost.topServices[0]?.name || 'N/A'}
                    subtext={`$${cost.topServices[0]?.amount || '0'}`}
                    icon={TrendingUp}
                    color="bg-purple-500/20 text-purple-400"
                />
            </div>

            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
                    <h3 className="font-semibold text-white flex items-center space-x-2">
                        <Layers className="w-4 h-4 text-indigo-400" />
                        <span>Top Services by Cost</span>
                    </h3>
                </div>
                <div className="p-6">
                    <div className="space-y-4">
                        {cost.topServices.map((service, idx) => (
                            <div key={idx} className="flex items-center">
                                <div className="w-32 text-sm text-slate-400 truncate">{service.name}</div>
                                <div className="flex-1 mx-4">
                                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-indigo-500 rounded-full"
                                            style={{ width: `${Math.min((parseFloat(service.amount) / parseFloat(cost.total.replace(/,/g, ''))) * 100, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <div className="w-20 text-right text-sm font-medium text-slate-200">
                                    ${service.amount}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
