"use client";

import { useState } from "react";
import { User, Phone, Mail, Lock, Loader2, Save } from "lucide-react";

export default function SettingsPage() {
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
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Account Settings</h1>
        <p className="mt-2 text-slate-500">Manage your personal information and security settings.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Profile Section */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 p-6 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Personal Information</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
                    <div className="mt-1 relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input name="name" className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="John Doe" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone Number</label>
                    <div className="mt-1 relative">
                      <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input name="phone" className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="+8801700000000" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                  <div className="mt-1 relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input name="email" type="email" className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="john@example.com" />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6 mt-6 dark:border-slate-800">
                  <h3 className="text-md font-semibold text-slate-800 dark:text-white mb-4">Change Password</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Current Password</label>
                      <div className="mt-1 relative">
                        <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input name="currentPassword" type="password" className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">New Password</label>
                      <div className="mt-1 relative">
                        <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input name="newPassword" type="password" className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
              {success && <p className="mt-4 text-sm text-green-500 font-medium">Profile updated successfully!</p>}

              <div className="mt-8 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar Help */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-slate-900 p-6 text-white text-sm">
            <h4 className="font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-green-400" /> Security Tip
            </h4>
            <p className="mt-3 opacity-80 leading-relaxed">
              Use a strong password with at least 8 characters, including numbers and special symbols. 
              Never share your dashboard login with anyone.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShieldCheck(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
