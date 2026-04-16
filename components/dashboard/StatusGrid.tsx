"use client";

import { useEffect, useState } from "react";
import { Clock, Globe, ArrowUpCircle, ArrowDownCircle, ShieldCheck, Calendar, Zap } from "lucide-react";

export function StatusGrid() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/status")
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-pulse">
    {[1, 2, 3, 4].map(i => (
      <div key={i} className="h-32 rounded-2xl bg-slate-100 dark:bg-slate-800" />
    ))}
  </div>;

  if (!data) return null;

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {/* Expiry Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-col justify-between h-full">
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-white/20 px-2 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              Subscription
            </span>
            <Calendar className="h-5 w-5 opacity-80" />
          </div>
          <div>
            <h3 className="text-3xl font-black mt-4">
              {data.daysRemaining} Days
            </h3>
            <p className="text-sm opacity-80 mt-1">Remaining until renewal</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <div className="rounded-lg bg-white/20 px-3 py-1 text-[10px] font-black uppercase backdrop-blur-md">
              Current: {data.packageName || "Basic"}
            </div>
            <button 
              onClick={() => (window as any).openUpgradeModal?.()}
              className="rounded-lg bg-white px-3 py-1 text-[10px] font-black uppercase text-indigo-600 shadow-sm transition-all hover:scale-105 active:scale-95"
            >
              Upgrade Plan
            </button>
          </div>
          <div className="mt-4 border-t border-white/20 pt-4 text-xs font-medium">
            Renews on {new Date(data.renewalDate).toLocaleDateString()}
          </div>
        </div>
        <Zap className="absolute -bottom-6 -right-6 h-32 w-32 opacity-10" />
      </div>

      {/* Online Status Card */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            data.online ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
          }`}>
            <Globe className="h-6 w-6" />
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
            data.online ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          }`}>
            {data.online ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
        <div className="mt-4">
          <h4 className="text-sm font-medium text-slate-500">Live Uptime</h4>
          <p className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">
            {data.uptime}
          </p>
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1">
            <ArrowUpCircle className="h-3.5 w-3.5 text-blue-500" />
            {data.traffic.up} MB
          </span>
          <span className="flex items-center gap-1">
            <ArrowDownCircle className="h-3.5 w-3.5 text-indigo-500" />
            {data.traffic.down} MB
          </span>
        </div>
      </div>

      {/* Account Info Card */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div className="mt-4">
          <h4 className="text-sm font-medium text-slate-500">PPPoE Credentials</h4>
          <p className="mt-1 text-lg font-bold text-slate-800 dark:text-white">
            ID: {data.pppoeUsername || "N/A"}
          </p>
          <div className="mt-2 flex gap-2">
            <button 
              onClick={() => alert("Redirecting to Router Setup...")}
              className="text-xs text-primary font-bold hover:underline"
            >
              View Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
