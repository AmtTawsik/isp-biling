"use client";

import { useState } from "react";
import { AddPackageModal } from "@/components/AddPackageModal";
import { Plus } from "lucide-react";

export function PackageListClient({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          Internet Packages
        </h1>
        <button 
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 font-medium text-white transition-colors hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Add Package
        </button>
      </div>

      {children}
      {isOpen && <AddPackageModal onClose={() => setIsOpen(false)} />}
    </div>
  );
}
