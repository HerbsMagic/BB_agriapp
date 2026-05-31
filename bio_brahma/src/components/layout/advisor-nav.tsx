"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, LayoutDashboard, MessageCircleQuestion, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

const ADVISOR_NAV_ITEMS = [
  { name: "Dashboard", href: "/advisor/dashboard", icon: LayoutDashboard },
  { name: "Farmers", href: "/advisor/farmers", icon: Users },
  { name: "Queries", href: "/advisor/queries", icon: MessageCircleQuestion },
  { name: "Visits", href: "/advisor/visits", icon: Calendar },
];

export function AdvisorNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area-bottom w-full max-w-md mx-auto">
      <ul className="flex items-center justify-around h-16 px-2">
        {ADVISOR_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          
          return (
            <li key={item.name} className="flex-1">
              <Link 
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                  isActive ? "text-[#1e4632]" : "text-slate-400 hover:text-slate-600"
                )}
              >
                <Icon className={cn("w-6 h-6", isActive ? "stroke-[2.5px]" : "stroke-[1.5px]")} />
                <span className={cn("text-[10px]", isActive ? "font-bold" : "font-medium")}>
                  {item.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
