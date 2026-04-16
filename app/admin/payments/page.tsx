import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ExportCSVButton } from "@/components/admin/ExportCSVButton";

export default async function AdminPayments() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;

  const payments = await prisma.payment.findMany({
    include: { user: true, bill: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
            All Payments
          </h1>
          <p className="mt-1 text-sm text-slate-500">View and export all customer transaction history.</p>
        </div>
        <ExportCSVButton label="Export for Accountant" endpoint="/api/admin/export/payments" />
      </div>

      <div className="overflow-hidden rounded-2xl glass-card">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Transaction ID</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Method</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">{payment.user.name}</td>
                <td className="px-6 py-4 font-mono text-xs">{payment.transactionId}</td>
                <td className="px-6 py-4">{new Date(payment.createdAt).toLocaleString()}</td>
                <td className="px-6 py-4 font-medium text-green-600 dark:text-green-400">৳{payment.amount}</td>
                <td className="px-6 py-4">{payment.method}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  No payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
