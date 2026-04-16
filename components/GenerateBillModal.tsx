"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface GenerateBillModalProps {
  onClose: () => void;
  customers: any[];
}

export function GenerateBillModal({ onClose, customers }: GenerateBillModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = {
      userId: formData.get("userId"),
      amount: formData.get("amount"),
      dueDate: formData.get("dueDate"),
    };

    try {
      const res = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const result = await res.json();
        throw new Error(result.error || "Failed to generate bill");
      }

      router.refresh();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">
          Generate New Bill
        </h2>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-500 dark:bg-red-900/30">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Select Customer</label>
            <select name="userId" required className="mt-1 block w-full rounded-xl border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white">
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Amount (৳)</label>
            <input name="amount" type="number" required className="mt-1 block w-full rounded-xl border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white" />
          </div>
          <div>
             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Due Date</label>
             <input name="dueDate" type="date" required className="mt-1 block w-full rounded-xl border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white" />
          </div>
          
          <div className="mt-8 flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={loading} className="rounded-xl px-4 py-2 font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="rounded-xl bg-primary px-6 py-2 font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50">
              {loading ? "Generating..." : "Generate Bill"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
