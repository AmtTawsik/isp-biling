"use client";

import { useState } from "react";
import { PaymentModal } from "@/components/PaymentModal";
import { PayAdvanceModal } from "@/components/PayAdvanceModal";
import Link from "next/link";
import { Download } from "lucide-react";

export default function CustomerBillsClient({ bills }: { bills: any[] }) {
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);

  // Get package price from first bill or default (Admin should ensure packages exist)
  const packagePrice = bills[0]?.amount || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          My Bills
        </h1>
        <button
          onClick={() => setShowAdvanceModal(true)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 dark:shadow-none"
        >
          Pay Advance
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl glass-card">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Due Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-mono text-xs">{bill.id.slice(-6)}</td>
                <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">৳{bill.amount}</td>
                <td className="px-6 py-4">{new Date(bill.dueDate).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    bill.status === "PAID" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                  }`}>
                    {bill.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  {bill.status === "UNPAID" ? (
                    <button
                      onClick={() => setSelectedBill(bill)}
                      className="inline-flex rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-hover transition-colors"
                    >
                      Pay Now
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Paid</span>
                  )}
                  <Link
                    href={`/dashboard/bills/${bill.id}/invoice`}
                    target="_blank"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-50 hover:text-primary dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                    title="Download Invoice PDF"
                  >
                    <Download className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
            {bills.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  No bills found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedBill && (
        <PaymentModal
          billId={selectedBill.id}
          amount={selectedBill.amount}
          onClose={() => setSelectedBill(null)}
        />
      )}

      {showAdvanceModal && (
        <PayAdvanceModal
          packagePrice={packagePrice}
          onClose={() => setShowAdvanceModal(false)}
        />
      )}
    </div>
  );
}
