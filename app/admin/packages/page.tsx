import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { PackageListClient } from "./PackageListClient";

export default async function AdminPackages() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;

  const packages = await prisma.package.findMany({
    orderBy: { price: "asc" },
  });

  return (
    <PackageListClient>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <div key={pkg.id} className="glass-card rounded-2xl p-6 transition-transform hover:-translate-y-1 hover:shadow-lg">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">{pkg.name}</h3>
            <div className="mt-4 flex items-baseline gap-2 text-primary">
              <span className="text-3xl font-bold">৳{pkg.price}</span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/mo</span>
            </div>
            <ul className="mt-6 space-y-3">
              <li className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">✓</div>
                {pkg.speed} Speed
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">✓</div>
                Unlimited Data
              </li>
            </ul>
          </div>
        ))}
      </div>
    </PackageListClient>
  );
}
