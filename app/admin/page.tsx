import { prisma } from "@/lib/prisma";
import { StatsCard } from "@/components/StatsCard";
import { Users, Receipt, CreditCard, Package, TrendingUp } from "lucide-react";
import { RevenueChart } from "@/components/RevenueChart";

export default async function AdminDashboard() {
  const [totalCustomers, totalBills, payments, totalPackages, expenses] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.bill.count(),
    prisma.payment.findMany({ select: { amount: true, createdAt: true } }),
    prisma.package.count(),
    prisma.expense.findMany({ select: { amount: true, date: true } }),
  ]);

  const totalPaymentsAggregate = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpensesAggregate = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netProfit = totalPaymentsAggregate - totalExpensesAggregate;

  // Simple Month Aggregation mapping for chart
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartData = months.map(m => ({ name: m, Revenue: 0, Expenses: 0, Profit: 0 }));
  
  payments.forEach(p => {
    const monthIdx = new Date(p.createdAt).getMonth();
    chartData[monthIdx].Revenue += p.amount;
  });
  expenses.forEach(e => {
    const monthIdx = new Date(e.date).getMonth();
    chartData[monthIdx].Expenses += e.amount;
  });
  chartData.forEach(d => d.Profit = d.Revenue - d.Expenses);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          Admin Overview
        </h1>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Customers"
          value={totalCustomers}
          icon={Users}
        />
        <StatsCard
          title="Active Packages"
          value={totalPackages}
          icon={Package}
        />
        <StatsCard
          title="Total Bills Issued"
          value={totalBills}
          icon={Receipt}
        />
        <StatsCard
          title="Total Revenue"
          value={`৳${totalPaymentsAggregate}`}
          icon={CreditCard}
        />
        <StatsCard
          title="Net Profit"
          value={`৳${netProfit}`}
          icon={TrendingUp}
        />
      </div>

      <div className="mt-8 rounded-2xl glass-card p-6">
        <h2 className="text-xl font-semibold mb-6 text-slate-800 dark:text-white">Revenue vs Expenses (Current Year)</h2>
        <div className="h-[400px]">
          <RevenueChart data={chartData} />
        </div>
      </div>
    </div>
  );
}
