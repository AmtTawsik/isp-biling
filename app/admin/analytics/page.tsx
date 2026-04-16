"use client";

import { useEffect, useState } from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from "recharts";
import { TrendingUp, Users, DollarSign, Package, Loader2 } from "lucide-react";

const COLORS = ['#4f46e5', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white">Business Intelligence</h1>
          <p className="mt-1 text-slate-500">Real-time performance metrics and revenue analysis.</p>
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          icon={DollarSign} 
          label="Estimated Revenue" 
          value={`৳${data.revenueTrend.reduce((acc: any, curr: any) => acc + curr.revenue, 0)}`}
          trend="+12% from last month"
          color="bg-primary"
        />
        <StatCard 
          icon={Users} 
          label="Total Growth" 
          value={data.userGrowth.reduce((acc: any, curr: any) => acc + curr.newUsers, 0)}
          trend="New subscribers this period"
          color="bg-indigo-500"
        />
        <StatCard 
          icon={TrendingUp} 
          label="Collection Rate" 
          value="94.2%" 
          trend="Target: 98%"
          color="bg-green-500"
        />
        <StatCard 
          icon={Package} 
          label="Active Packages" 
          value={data.packageDistribution.length} 
          trend="Premium vs Standard"
          color="bg-purple-500"
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Revenue Trend Chart */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-6 text-lg font-bold text-slate-800 dark:text-white">Revenue Trend (Last 6 Months)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenueTrend}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-6 text-lg font-bold text-slate-800 dark:text-white">New Subscribers</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="newUsers" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Package Distribution Pie */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-6 text-lg font-bold text-slate-800 dark:text-white">Package Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.packageDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.packageDistribution.map((entry: any, index: any) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ticket Summary */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-6 text-lg font-bold text-slate-800 dark:text-white">Support Health</h3>
          <div className="space-y-6">
            {data.ticketSummary.map((t: any) => (
              <div key={t.status} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full ${t.status === 'OPEN' ? 'bg-red-500' : t.status === 'RESOLVED' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t.status.replace("_", " ")}</span>
                </div>
                <span className="text-sm font-bold text-slate-800 dark:text-white">{t.count} Tickets</span>
              </div>
            ))}
            {data.ticketSummary.length === 0 && <p className="text-slate-400">No support data available.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend, color }: any) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="mt-4">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">{label}</h4>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-800 dark:text-white">{value}</span>
        </div>
        <p className="mt-2 text-xs font-medium text-green-500">{trend}</p>
      </div>
    </div>
  );
}
