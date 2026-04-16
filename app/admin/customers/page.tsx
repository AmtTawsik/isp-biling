import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { CustomerListClient } from "./CustomerListClient";
import { CustomerActions } from "@/components/admin/CustomerActions";

export default async function AdminCustomers() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;

  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: { package: true },
    orderBy: { createdAt: "desc" },
  });
  const packages = await prisma.package.findMany({ orderBy: { price: "asc" } });

  return (
    <CustomerListClient packages={packages}>
      <div className="overflow-hidden rounded-2xl glass-card">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-700 dark:text-slate-300">
            <tr>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Phone</th>
              <th className="px-6 py-4">Package</th>
              <th className="px-6 py-4">Joined</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    customer.connectionStatus === "ACTIVE" 
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" 
                      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                  }`}>
                    {customer.connectionStatus}
                  </span>
                </td>
                <td className="px-6 py-4">{customer.email}</td>
                <td className="px-6 py-4">{customer.phone || "-"}</td>
                <td className="px-6 py-4">
                  {customer.package ? (
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                      {customer.package.name} (৳{customer.package.price})
                    </span>
                  ) : (
                    <span className="text-slate-400">Not assigned</span>
                  )}
                </td>
                <td className="px-6 py-4">{new Date(customer.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-right">
                  <CustomerActions userId={customer.id} currentStatus={customer.connectionStatus} />
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </CustomerListClient>
  );
}
