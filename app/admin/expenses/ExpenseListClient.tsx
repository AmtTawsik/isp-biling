"use client";

import { useState } from "react";
import { AddExpenseModal } from "@/components/AddExpenseModal";
import { Plus } from "lucide-react";

export function ExpenseListClient({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          Company Expenses
        </h1>
        <button 
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 font-medium text-white transition-colors hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Add Expense
        </button>
      </div>

      {children}
      {isOpen && <AddExpenseModal onClose={() => setIsOpen(false)} />}
    </div>
  );
}
