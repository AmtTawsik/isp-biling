import { prisma } from "@/lib/prisma";
import { Receipt, CreditCard, AlertCircle } from "lucide-react";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { PayAdvanceButton } from "@/components/PayAdvanceButton";
import { StatusGrid } from "@/components/dashboard/StatusGrid";
import { RouterManagement } from "@/components/dashboard/RouterManagement";
import { UpgradePackageModal } from "@/components/dashboard/UpgradePackageModal";

export default async function CustomerDashboard() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const [unpaidBills, payments, user] = await Promise.all([
    prisma.bill.findMany({
      where: { userId: session.user.id, status: "UNPAID" },
    }),
    prisma.payment.aggregate({
      where: { userId: session.user.id },
      _sum: { amount: true },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: { package: true }
    })
  ]);

  const totalDue = unpaidBills.reduce((acc, bill) => acc + bill.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          Welcome back, {session.user.name}
        </h1>
      </div>

      <StatusGrid />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {unpaidBills.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-red-100 bg-red-50 dark:border-red-900/30 dark:bg-red-900/10">
              <div className="p-6">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-red-800 dark:text-red-400">
                  <AlertCircle className="h-5 w-5" />
                  You have {unpaidBills.length} pending bill(s)
                </h3>
                <p className="mt-2 text-red-600 dark:text-red-300">
                  Please pay your bills to avoid connection suspension.
                </p>
                <div className="mt-4">
                  <Link
                    href="/dashboard/bills"
                    className="inline-flex rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
                  >
                    Pay Now
                  </Link>
                </div>
              </div>
            </div>
          )}
          
          <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
            <h2 className="text-xl font-semibold mb-4 text-slate-800 dark:text-white">Quick Links</h2>
            <div className="flex flex-col gap-4">
              <Link href="/dashboard/bills" className="flex items-center gap-3 text-primary hover:underline font-medium">
                <Receipt className="h-5 w-5" /> View all bills
              </Link>
              <PayAdvanceButton packagePrice={user?.package?.price || 0} />
              <Link href="/dashboard/payments" className="flex items-center gap-3 text-primary hover:underline font-medium">
                <CreditCard className="h-5 w-5" /> View payment history
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <RouterManagement />
        </div>
      </div>

      <UpgradePackageModal />
    </div>
  );
}
