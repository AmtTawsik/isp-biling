"use client";

import { useState } from "react";
import { GenerateBillModal } from "@/components/GenerateBillModal";
import { ExportCSVButton } from "@/components/admin/ExportCSVButton";
import { Plus } from "lucide-react";

export function BillListClient({ children, customers }: { children: React.ReactNode; customers: any[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          All Bills
        </h1>
        <div className="flex items-center gap-3">
          <ExportCSVButton label="Export Bills" endpoint="/api/admin/export/bills" />
          <button 
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" /> Generate Bill
          </button>
        </div>
      </div>

      {children}
      {isOpen && <GenerateBillModal onClose={() => setIsOpen(false)} customers={customers} />}
    </div>
  );
}
