"use client";

import { useState } from "react";
import { Lock, Eye, EyeOff, Loader2, RefreshCw, AlertCircle } from "lucide-react";

export function RouterManagement() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  const handleReset = async () => {
    if (!newPass || newPass.length < 4) {
      setMsg({ type: "error", text: "Password must be at least 4 characters." });
      return;
    }

    if (!confirm("This will disconnect you from the internet and force a router reconnection. Are you sure?")) return;

    setLoading(true);
    setMsg({ type: "", text: "" });

    try {
      const res = await fetch("/api/dashboard/pppoe-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: newPass }),
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to reset");
      }

      setMsg({ type: "success", text: "Router password updated! Please update your router settings." });
      setNewPass("");
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Router Management</h3>
        <Lock className="h-5 w-5 text-slate-400" />
      </div>
      <p className="mt-2 text-sm text-slate-500">
        Update your PPPoE secret password. Note: Your router will disconnect immediately.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">New Router Password</label>
          <div className="mt-1 relative">
            <input 
              type={showPass ? "text" : "password"}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:bg-white focus:ring-2 focus:ring-primary/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white transition-all"
              placeholder="Min 4 characters"
            />
            <button 
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            >
              {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {msg.text && (
          <div className={`flex items-center gap-2 rounded-lg p-3 text-xs font-semibold ${
            msg.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
          }`}>
            <AlertCircle className="h-4 w-4" />
            {msg.text}
          </div>
        )}

        <button
          onClick={handleReset}
          disabled={loading || !newPass}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 font-bold text-white transition-all hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCw className="h-5 w-5" />}
          Update Router Password
        </button>
      </div>
    </div>
  );
}
