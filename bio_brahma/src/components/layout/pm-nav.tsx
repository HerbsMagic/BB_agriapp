"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, UserCheck, AlertCircle, Settings, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const PM_NAV_ITEMS = [
  { name: "Dashboard", href: "/pm/dashboard", icon: LayoutDashboard },
  { name: "Analytics", href: "/pm/analytics", icon: BarChart3 },
  { name: "Farmers", href: "/pm/farmers", icon: Users },
  { name: "Issues", href: "/pm/issues", icon: AlertCircle },
  { name: "Users", href: "/pm/users", icon: Settings },
];

export function PmNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area-bottom w-full max-w-md mx-auto">
      <ul className="flex items-center justify-around h-16 px-2">
        {PM_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <li key={item.name} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                  isActive ? "text-green-600" : "text-slate-500 hover:text-slate-900"
                )}
              >
                <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
