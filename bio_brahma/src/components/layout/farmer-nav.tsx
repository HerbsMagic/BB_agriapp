"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarClock, MessageCircleQuestion, CloudSun } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function FarmerNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { key: "nav.dashboard" as const, href: "/farmer/dashboard", icon: LayoutDashboard },
    { key: "nav.reminders" as const, href: "/farmer/reminders", icon: CalendarClock },
    { key: "nav.inputs" as const, href: "/farmer/inputs", icon: MessageCircleQuestion },
    { key: "nav.insights" as const, href: "/farmer/insights", icon: CloudSun },
  ];

  if (pathname === "/farmer/setup") return null;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area-bottom w-full max-w-md mx-auto">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.key} 
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive ? "text-[#1e4632]" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? "stroke-[2.5px]" : "stroke-2"}`} />
              <span className={`text-[10px] ${isActive ? "font-semibold" : "font-medium"}`}>
                {t(item.key)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
