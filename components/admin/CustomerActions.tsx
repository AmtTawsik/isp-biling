"use client";

import { useState } from "react";
import { Power, PowerOff, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function CustomerActions({ userId, currentStatus }: { userId: string; currentStatus: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const toggleStatus = async () => {
    const newStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    if (!confirm(`Are you sure you want to set this customer to ${newStatus}?`)) return;

    setLoading(true);
    try {
      const res = await fetch("/api/customers/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");
      
      router.refresh();
    } catch (error) {
      alert("Error updating connection status");
    } finally {
      setLoading(false);
    }
  };

  const deleteCustomer = async () => {
    if (!confirm("Are you sure you want to PERMANENTLY delete this customer? This will also remove their secret from the MikroTik router.")) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/customers?id=${userId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete customer");
      
      router.refresh();
    } catch (error) {
      alert("Error deleting customer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2 justify-end">
      <button
        onClick={toggleStatus}
        disabled={loading}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
          currentStatus === "ACTIVE"
            ? "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400"
            : "bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400"
        } disabled:opacity-50`}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : currentStatus === "ACTIVE" ? (
          <PowerOff className="h-3.5 w-3.5" />
        ) : (
          <Power className="h-3.5 w-3.5" />
        )}
        {currentStatus === "ACTIVE" ? "Suspend" : "Activate"}
      </button>

      <button
        onClick={deleteCustomer}
        disabled={loading}
        className="rounded-lg bg-slate-50 p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:bg-slate-800/50 dark:hover:bg-red-900/20 transition-all"
        title="Delete Customer"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
