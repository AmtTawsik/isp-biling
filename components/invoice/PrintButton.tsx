"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-transform hover:scale-110 md:h-14 md:w-14"
      title="Print Invoice"
    >
      <Printer className="h-6 w-6" />
    </button>
  );
}
