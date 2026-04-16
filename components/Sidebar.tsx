import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Users,
  Package,
  Receipt,
  CreditCard,
  LogOut,
  HelpCircle,
  PiggyBank,
  Settings,
  TrendingUp,
  ShieldCheck,
  X,
} from "lucide-react";

type NavItem = {
  name: string;
  href: string;
  icon: React.ElementType;
};

const adminNav: NavItem[] = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Customers", href: "/admin/customers", icon: Users },
  { name: "Packages", href: "/admin/packages", icon: Package },
  { name: "Bills", href: "/admin/bills", icon: Receipt },
  { name: "Payments", href: "/admin/payments", icon: CreditCard },
  { name: "Expenses", href: "/admin/expenses", icon: PiggyBank },
  { name: "Analytics", href: "/admin/analytics", icon: TrendingUp },
  { name: "Support Tickets", href: "/admin/tickets", icon: HelpCircle },
  { name: "Security Logs", href: "/admin/logs", icon: ShieldCheck },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

const customerNav: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Bills", href: "/dashboard/bills", icon: Receipt },
  { name: "Payment History", href: "/dashboard/payments", icon: CreditCard },
  { name: "Support", href: "/dashboard/tickets", icon: HelpCircle },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar({ 
  role, 
  isOpen, 
  onClose 
}: { 
  role: "ADMIN" | "TECHNICIAN" | "CUSTOMER";
  isOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  
  // Define navigation based on specific role
  let navItems = customerNav;
  if (role === "ADMIN") {
    navItems = adminNav;
  } else if (role === "TECHNICIAN") {
    // Technicians see Customers, Support, and Dashboard but NOT Analytics/Logs/Pricing
    navItems = adminNav.filter(item => 
      ["Dashboard", "Customers", "Support Tickets"].includes(item.name)
    );
  }

  return (
    <>
      {/* Backdrop for Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <div className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white border-r border-slate-200 dark:bg-slate-900 dark:border-slate-800 transition-transform duration-300 lg:static lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="flex h-16 items-center justify-between px-6">
          <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
            ISP Billing
          </span>
          <button onClick={onClose} className="lg:hidden text-slate-500">
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "text-slate-600 hover:bg-slate-50 hover:text-primary dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <item.icon
                  className={`h-5 w-5 ${isActive ? "text-white" : "text-slate-400 group-hover:text-primary"}`}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4">
          <button
            onClick={() => signOut()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-900/30 dark:hover:text-red-400"
          >
            <LogOut className="h-5 w-5 text-slate-400" />
            Logout
          </button>
        </div>
      </div>
    </>
  );
}
