"use client";

import { useState } from "react";
import { User, Shield, Mail, Lock, Loader2, Save, Globe, Database } from "lucide-react";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/dashboard/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const result = await res.json();
        throw new Error(result.error || "Failed to update profile");
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">System Settings</h1>
        <p className="mt-2 text-slate-500">Manage administrator profile and global system configurations.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* Admin Profile Section */}
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 p-6 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Admin Profile</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Display Name</label>
                    <div className="mt-1 relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input name="name" className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Admin Name" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Admin Email</label>
                    <div className="mt-1 relative">
                      <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input name="email" type="email" className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6 mt-6 dark:border-slate-800">
                  <h3 className="text-md font-semibold text-slate-800 dark:text-white mb-4">Change Admin Password</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Current Password</label>
                      <input name="currentPassword" type="password" className="w-full rounded-xl border border-slate-200 py-2 px-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">New Password</label>
                      <input name="newPassword" type="password" className="w-full rounded-xl border border-slate-200 py-2 px-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                    </div>
                  </div>
                </div>
              </div>

              {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
              {success && <p className="mt-4 text-sm text-green-500 font-medium">Profile updated successfully!</p>}

              <div className="mt-8 flex justify-end">
                <button type="submit" disabled={loading} className="flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 font-bold text-white shadow-lg transition-all hover:bg-primary-hover disabled:opacity-50">
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Update Admin Profile
                </button>
              </div>
            </form>
          </div>

          {/* System Config Placeholder */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 opacity-60 grayscale cursor-not-allowed">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <Globe className="h-5 w-5" /> Global System Configuration
            </h2>
            <p className="mt-2 text-sm text-slate-500">Configure router IP, payment gateway keys, and SMTP settings.</p>
            <div className="mt-6 flex items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-xl">
               <span className="text-sm font-bold text-slate-400">Environment Variables Managed via Hosting Dashboard</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-primary p-6 text-white shadow-xl shadow-primary/20">
            <h4 className="font-bold flex items-center gap-2">
              <Database className="h-5 w-5" /> Database Status
            </h4>
            <div className="mt-4 space-y-2 text-sm opacity-90">
               <p>Connected to: MongoDB Atlas</p>
               <p>Region: Asia Pacific</p>
               <p>Status: Healthy</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
