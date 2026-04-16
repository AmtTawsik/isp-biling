"use client";

import { useState, useEffect } from "react";
import { X, Zap, ChevronRight, CheckCircle2, Loader2 } from "lucide-react";

export function UpgradePackageModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [requesting, setRequesting] = useState<string | null>(null);

  useEffect(() => {
    // Expose open function to window (simple way to trigger from StatusGrid)
    (window as any).openUpgradeModal = () => setIsOpen(true);
    
    if (isOpen) {
      setLoading(true);
      fetch("/api/packages")
        .then(res => res.json())
        .then(data => {
          setPackages(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [isOpen]);

  const handleUpgradeRequest = async (pkg: any) => {
    setRequesting(pkg.id);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: `UPGRADE REQUEST: ${pkg.name}`,
          message: `I would like to upgrade my internet plan to ${pkg.name} (${pkg.speed}) for ৳${pkg.price}/month. Please process this change.`,
        }),
      });

      if (res.ok) {
        alert("Request Sent! A support ticket has been opened for your upgrade.");
        setIsOpen(false);
      } else {
        throw new Error("Failed to send request");
      }
    } catch (error) {
       alert("Error sending request. Please try again or call support.");
    } finally {
      setRequesting(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[2.5rem] bg-white shadow-2xl dark:bg-slate-900">
        <button 
          onClick={() => setIsOpen(false)}
          className="absolute right-6 top-6 rounded-full bg-slate-100 p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-8 md:p-12">
          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">Upgrade Your Speed</h2>
            <p className="mt-2 text-slate-500">Select a premium plan to boost your connectivity.</p>
          </div>

          {loading ? (
            <div className="flex py-20 justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {packages.map((pkg) => (
                <div 
                  key={pkg.id} 
                  className="group relative flex flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:border-primary/50 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{pkg.name}</h3>
                      <p className="text-sm font-black text-primary uppercase tracking-tighter">{pkg.speed}</p>
                    </div>
                    <Zap className="h-5 w-5 text-slate-200 group-hover:text-primary transition-colors" />
                  </div>

                  <div className="mb-6 flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">৳{pkg.price}</span>
                    <span className="text-xs text-slate-400">/mo</span>
                  </div>

                  <button
                    disabled={requesting !== null}
                    onClick={() => handleUpgradeRequest(pkg)}
                    className="mt-auto flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3 text-sm font-bold text-white transition-all hover:bg-primary disabled:opacity-50"
                  >
                    {requesting === pkg.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>Select Plan <ChevronRight className="h-4 w-4" /></>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex items-center gap-2 rounded-2xl bg-indigo-50 p-4 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <p>Your request will be processed by our team within 2-4 hours. You will receive an SMS confirmation.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
