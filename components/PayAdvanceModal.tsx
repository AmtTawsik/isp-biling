"use client";

import { useState } from "react";

interface PayAdvanceModalProps {
  packagePrice: number;
  onClose: () => void;
}

export function PayAdvanceModal({ packagePrice, onClose }: PayAdvanceModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [months, setMonths] = useState(1);

  const handlePayment = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/payments/advance/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ advanceMonths: months }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Payment gateway init failed");
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
          Pay Advance
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Extend your connection by paying for future months.
        </p>

        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Number of Months
          </label>
          <input 
            type="number" 
            min="1" 
            max="12" 
            value={months}
            onChange={(e) => setMonths(Math.max(1, parseInt(e.target.value) || 1))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center border border-slate-100 dark:border-slate-700">
          <div className="flex flex-col">
             <span className="text-xs text-slate-500 uppercase">Package Price</span>
             <span className="text-sm font-medium">৳{packagePrice} / mo</span>
          </div>
          <div className="flex flex-col items-end">
             <span className="text-xs text-slate-500 uppercase">Total to Pay</span>
             <span className="text-xl font-bold text-primary">৳{packagePrice * months}</span>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-500 dark:bg-red-900/30">
            {error}
          </div>
        )}

        <div className="mt-8 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl px-4 py-2 font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handlePayment}
            disabled={loading}
            className="rounded-xl bg-primary px-6 py-2 font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {loading ? "Redirecting..." : "Proceed to Payment"}
          </button>
        </div>
      </div>
    </div>
  );
}
