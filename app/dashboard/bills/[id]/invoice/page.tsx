import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Receipt } from "lucide-react";
import { PrintButton } from "@/components/invoice/PrintButton";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bill = await prisma.bill.findUnique({
    where: { id },
    include: {
      user: {
        include: { package: true }
      },
      payments: {
        where: { status: "SUCCESS" }
      }
    }
  });

  if (!bill) notFound();

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl bg-white shadow-sm print:shadow-none">
        {/* Invoice Header */}
        <div className="bg-primary p-8 text-white md:p-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-2 text-2xl font-bold">
                <Receipt className="h-8 w-8" />
                <span>ISP BILING</span>
              </div>
              <p className="mt-1 opacity-80">Premium Internet Services</p>
            </div>
            <div className="text-right">
              <h1 className="text-3xl font-bold uppercase tracking-wider">Invoice</h1>
              <p className="opacity-80">#{bill.id.slice(-8).toUpperCase()}</p>
            </div>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="p-8 md:p-12">
          <div className="grid grid-cols-2 gap-12">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Bill To</h3>
              <div className="mt-3">
                <p className="text-lg font-bold text-slate-800">{bill.user.name}</p>
                <p className="text-slate-600">{bill.user.email}</p>
                <p className="text-slate-600">{bill.user.phone || "No phone provided"}</p>
              </div>
            </div>
            <div className="text-right">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Invoice Details</h3>
              <div className="mt-3 space-y-1">
                <p className="text-slate-600"><span className="font-medium">Issue Date:</span> {new Date(bill.createdAt).toLocaleDateString()}</p>
                <p className="text-slate-600"><span className="font-medium">Due Date:</span> {new Date(bill.dueDate).toLocaleDateString()}</p>
                <p className="text-slate-600"><span className="font-medium">Status:</span> 
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-bold ${
                    bill.status === "PAID" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}>
                    {bill.status}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 overflow-hidden rounded-xl border border-slate-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-6 py-4 font-semibold">Service Description</th>
                  <th className="px-6 py-4 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-6 py-6">
                    <p className="font-bold text-slate-800">Internet Subscription</p>
                    <p className="text-xs text-slate-500">{bill.user.package?.name || "Standard Plan"} - {bill.user.package?.speed || ""}</p>
                  </td>
                  <td className="px-6 py-6 text-right font-medium text-slate-800">
                    ৳{bill.amount.toFixed(2)}
                  </td>
                </tr>
              </tbody>
              <tfoot className="bg-slate-50/50">
                <tr>
                  <td className="px-6 py-4 text-right font-bold text-slate-600">Total Amount</td>
                  <td className="px-6 py-4 text-right text-lg font-bold text-primary">৳{bill.amount.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {bill.payments.length > 0 && (
            <div className="mt-12">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Payment Information</h3>
              <div className="mt-4 space-y-3">
                {bill.payments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg bg-green-50/50 p-4 border border-green-100">
                    <div>
                      <p className="text-sm font-bold text-green-800">Transaction Successful</p>
                      <p className="text-xs text-green-600">ID: {p.transactionId}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-800">৳{p.amount.toFixed(2)}</p>
                      <p className="text-xs text-green-600">{new Date(p.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-12 text-center text-xs text-slate-400 print:mt-24">
            <p>Thank you for your business! If you have any questions, contact our support.</p>
            <p className="mt-1">Generated on {new Date().toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Floating Action Buttons (Hidden on Print) */}
      <div className="fixed bottom-8 right-8 flex gap-3 print:hidden">
        <PrintButton />
      </div>
    </div>
  );
}
