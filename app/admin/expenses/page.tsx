import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ExpenseListClient } from "./ExpenseListClient";

export default async function AdminExpenses() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;

  const expenses = await prisma.expense.findMany({
    orderBy: { date: "desc" },
  });

  return (
    <ExpenseListClient>
      <div className="overflow-hidden rounded-2xl glass-card">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4 font-bold text-primary">Amount</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4">{new Date(expense.date).toLocaleDateString()}</td>
                <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">{expense.title}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                    {expense.category.replace("_", " ")}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-red-600 dark:text-red-400">
                  - ৳{expense.amount}
                </td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                  No expenses tracked yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ExpenseListClient>
  );
}
