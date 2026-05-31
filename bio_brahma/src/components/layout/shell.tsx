"use client";

import { MobileNav } from "./mobile-nav";
import { DesktopSidebar } from "./desktop-sidebar";
import { LogOut, Sprout } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <DesktopSidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-slate-200 shrink-0">
          <div className="flex items-center space-x-2 text-primary">
            <Sprout className="w-6 h-6" />
            <span className="font-bold text-lg">Bio Brahma</span>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Log out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </header>
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <div className="max-w-screen-xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
