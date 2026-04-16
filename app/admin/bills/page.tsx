import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { BillListClient } from "./BillListClient";
import Link from "next/link";
import { Download } from "lucide-react";

export default async function AdminBills() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;

  const bills = await prisma.bill.findMany({
    include: { user: true },
    orderBy: { dueDate: "desc" },
  });

  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    select: { id: true, name: true, email: true },
  });

  return (
    <BillListClient customers={customers}>
      <div className="overflow-hidden rounded-2xl glass-card">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Due Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">{bill.user.name}</td>
                <td className="px-6 py-4 font-medium">৳{bill.amount}</td>
                <td className="px-6 py-4">{new Date(bill.dueDate).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    bill.status === "PAID" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                  }`}>
                    {bill.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link
                    href={`/dashboard/bills/${bill.id}/invoice`}
                    target="_blank"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-50 hover:text-primary dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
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
    </BillListClient>
  );
}
