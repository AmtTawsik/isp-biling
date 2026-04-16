"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function AdminTicketClient({ tickets }: { tickets: any[] }) {
  const router = useRouter();
  const [processing, setProcessing] = useState<string | null>(null);

  const handleStatusChange = async (ticketId: string, status: string) => {
    setProcessing(ticketId);
    try {
      await fetch("/api/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, status }),
      });
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          Help Desk Tickets
        </h1>
      </div>

      <div className="overflow-hidden rounded-2xl glass-card">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Subject</th>
              <th className="px-6 py-4">Message</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">
                  {ticket.user.name} <br />
                  <span className="text-xs text-slate-500 font-normal">{ticket.user.phone}</span>
                </td>
                <td className="px-6 py-4 font-medium">
                  <Link href={`/admin/tickets/${ticket.id}`} className="text-slate-800 dark:text-white hover:text-primary transition-colors">
                    {ticket.subject}
                  </Link>
                </td>
                <td className="px-6 py-4 max-w-[200px] truncate" title={ticket.message}>{ticket.message}</td>
                <td className="px-6 py-4">
                  <select 
                    value={ticket.status}
                    onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                    disabled={processing === ticket.id}
                    className={`rounded-lg px-2 py-1 text-xs font-medium outline-none ${
                        ticket.status === "OPEN" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" :
                        ticket.status === "IN_PROGRESS" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" :
                        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                    }`}
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-right">
                  {processing === ticket.id && <span className="text-xs text-slate-400 animate-pulse">Updating...</span>}
                </td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  No tickets down here. Good job!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
