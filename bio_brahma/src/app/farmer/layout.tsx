"use client";

import { FarmerNav } from "@/components/layout/farmer-nav";
import { DesktopSidebar } from "@/components/layout/desktop-sidebar";
import { LanguageProvider } from "@/components/LanguageProvider";
import { usePathname } from "next/navigation";

export default function FarmerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isSetupPage = pathname === "/farmer/setup";

  return (
    <LanguageProvider>
      <div className="flex min-h-screen bg-slate-50 overflow-hidden">
        {!isSetupPage && <DesktopSidebar />}
        <div className="flex-1 overflow-y-auto pb-16 md:pb-0 relative">
          <main className={cn(
            "w-full max-w-screen-xl mx-auto min-h-screen bg-white md:bg-slate-50 shadow-sm md:shadow-none p-0",
            !isSetupPage && "md:p-6 lg:p-8"
          )}>
            {children}
          </main>
        </div>
        {!isSetupPage && <FarmerNav />}
      </div>
    </LanguageProvider>
  );
}

// Helper to handle class joining since we used cn
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
