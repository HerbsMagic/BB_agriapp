"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Sprout, MessageSquare, Calendar, Settings, LogOut, LayoutDashboard, CalendarClock, MessageCircleQuestion, CloudSun, Users, BarChart3, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/components/LanguageProvider";

const PM_NAV_ITEMS = [
  { name: "Dashboard", href: "/pm/dashboard", icon: Home },
  { name: "Analytics", href: "/pm/analytics", icon: BarChart3 },
  { name: "Farmer Tracker", href: "/pm/farmers", icon: Sprout },
  { name: "Advisor Tracker", href: "/pm/advisors", icon: Calendar },
  { name: "Users", href: "/pm/users", icon: Users },
  { name: "Issues Log", href: "/pm/issues", icon: MessageSquare },
];

const FARMER_NAV_KEYS = [
  { key: "nav.dashboard" as const, href: "/farmer/dashboard", icon: LayoutDashboard },
  { key: "nav.reminders" as const, href: "/farmer/reminders", icon: CalendarClock },
  { key: "nav.inputs" as const, href: "/farmer/inputs", icon: MessageCircleQuestion },
  { key: "nav.insights" as const, href: "/farmer/insights", icon: CloudSun },
];

const ADVISOR_NAV_ITEMS = [
  { name: "Dashboard", href: "/advisor/dashboard", icon: LayoutDashboard },
  { name: "Farmers", href: "/advisor/farmers", icon: Users },
  { name: "Queries", href: "/advisor/queries", icon: MessageCircleQuestion },
  { name: "Visits", href: "/advisor/visits", icon: Calendar },
];

export function DesktopSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  
  const isFarmer = pathname?.startsWith("/farmer");
  const isAdvisor = pathname?.startsWith("/advisor");

  // Only use the language hook for farmer pages
  const langContext = isFarmer ? useLanguage() : null;
  const locale = langContext?.locale ?? "en";
  const tFn = langContext?.t;

  const navItems = isFarmer
    ? FARMER_NAV_KEYS.map(item => ({ name: tFn ? tFn(item.key) : item.key, href: item.href, icon: item.icon }))
    : isAdvisor
    ? ADVISOR_NAV_ITEMS
    : PM_NAV_ITEMS;

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleToggleLanguage = () => {
    if (langContext) {
      langContext.setLocale(locale === "en" ? "mr" : "en");
    }
  };

  return (
    <div className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0">
      <div className="flex items-center justify-center h-16 border-b border-slate-200">
        <span className="text-lg font-bold text-primary">Bio Brahma</span>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon className={cn("w-5 h-5 mr-3", isActive ? "text-primary" : "text-slate-400")} />
              {item.name}
            </Link>
          );
        })}
      </div>
      
      <div className="p-4 border-t border-slate-200 space-y-1">
        {isFarmer && (
          <button 
            onClick={handleToggleLanguage}
            className="flex items-center w-full px-4 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Globe className="w-5 h-5 mr-3 text-slate-400" />
            {tFn ? tFn("common.language") : (locale === "en" ? "मराठी" : "English")}
          </button>
        )}
        <button 
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-2 mt-1 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3 text-red-400" />
          {isFarmer && tFn ? tFn("common.logout") : "Log Out"}
        </button>
      </div>
    </div>
  );
}
