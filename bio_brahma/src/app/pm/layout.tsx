import { PmNav } from "@/components/layout/pm-nav";
import { DesktopSidebar } from "@/components/layout/desktop-sidebar";

export default function PmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden">
      <DesktopSidebar />
      <div className="flex-1 overflow-y-auto pb-16 md:pb-0 relative">
        <main className="w-full max-w-screen-xl mx-auto min-h-screen bg-slate-50 shadow-sm md:shadow-none p-0 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
      <PmNav />
    </div>
  );
}
