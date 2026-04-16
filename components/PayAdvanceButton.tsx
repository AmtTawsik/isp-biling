"use client";

import { useState } from "react";
import { PayAdvanceModal } from "./PayAdvanceModal";
import { CreditCard } from "lucide-react";

export function PayAdvanceButton({ packagePrice }: { packagePrice: number }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-3 text-indigo-600 hover:underline font-medium"
      >
        <CreditCard className="h-5 w-5" /> Pay for future months
      </button>

      {showModal && (
        <PayAdvanceModal
          packagePrice={packagePrice}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
