"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import {
  Users,
  MessageSquare,
  AlertTriangle,
  Activity,
  AlertCircle,
  LogOut,
  ChevronRight,
  TrendingUp,
  Loader2,
  ClipboardList,
  CalendarCheck,
  Bell,
  MapPin
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface AdvisorStats {
  userName?: string;
  totalFarmers: number;
  pendingQueries: number;
  overdueQueries: number;
  visitsThisMonth: number;
  avgHealth: number;
  alerts: string[];
  nextReminder?: {
    title: string;
    due_date: string;
  };
}

export default function AdvisorDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<AdvisorStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/advisor/stats");
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);



  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
        <p className="text-slate-500 font-bold animate-pulse">Loading Advisor Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-green-600" />
            Welcome, {stats?.userName || "Advisor"}
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Your farmers, queries & field activity</p>
        </div>

      </header>

      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">

        {/* Alerts Section */}
        {stats?.alerts?.length > 0 && (
          <section className="animate-in slide-in-from-top-4 duration-500">
            <div className="bg-white border-2 border-red-100 rounded-3xl p-6 flex items-start gap-4 shadow-xl shadow-red-50 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <AlertCircle className="w-20 h-20 text-red-600" />
              </div>
              <div className="bg-red-500 p-2.5 rounded-xl shadow-lg shadow-red-200">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              <div className="relative z-10">
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">Attention Required</h3>
                <ul className="space-y-2">
                  {stats.alerts.map((alert: string, i: number) => (
                    <li key={i} className="text-sm text-slate-600 font-bold flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      {alert}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Performance Grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <Card className="p-5 md:p-6 border-none shadow-xl shadow-slate-200/50 bg-slate-900 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Users className="w-14 h-14" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Farmers</p>
            <h2 className="text-3xl md:text-4xl font-black">{stats?.totalFarmers || 0}</h2>
            <p className="text-[10px] text-slate-500 font-bold mt-2 uppercase tracking-wider">Assigned to You</p>
          </Card>

          <Card className="p-5 md:p-6 border-none shadow-xl shadow-slate-200/50 bg-white relative overflow-hidden group border-l-4 border-amber-500">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-amber-600">
              <MessageSquare className="w-14 h-14" />
            </div>
            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Pending</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900">{stats?.pendingQueries || 0}</h2>
            <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-wider">
              {stats?.overdueQueries > 0 && <span className="text-red-500">{stats.overdueQueries} overdue</span>}
              {!stats?.overdueQueries && "Open Queries"}
            </p>
          </Card>

          <Card className="p-5 md:p-6 border-none shadow-xl shadow-slate-200/50 bg-white relative overflow-hidden group border-l-4 border-blue-500">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-blue-600">
              <CalendarCheck className="w-14 h-14" />
            </div>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Visits</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900">{stats?.visitsThisMonth || 0}</h2>
            <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-wider">This Month</p>
          </Card>

          <Card className="p-5 md:p-6 border-none shadow-xl shadow-green-100/50 bg-gradient-to-br from-green-600 to-green-700 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-14 h-14" />
            </div>
            <p className="text-[10px] font-black text-green-100 uppercase tracking-widest mb-1">Health</p>
            <h2 className="text-3xl md:text-4xl font-black">{stats?.avgHealth || 0}%</h2>
            <p className="text-[10px] text-green-100/60 font-bold mt-2 uppercase tracking-wider">Avg Crop Health</p>
          </Card>
        </section>

        {/* Next Reminder */}
        {stats?.nextReminder && (
          <section className="bg-[#e0f7fa] border border-[#b2ebf2] p-5 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-cyan-600 p-2 rounded-xl">
                <Bell className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Next Field Visit</p>
                <p className="text-sm font-black text-slate-800">
                  {stats.nextReminder.title} — {new Date(stats.nextReminder.due_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Quick Nav */}
        <section className="space-y-4">
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <Activity className="w-5 h-5 text-slate-400" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/advisor/farmers">
              <Card className="p-6 flex items-center justify-between border-none shadow-lg shadow-slate-200/50 hover:shadow-xl hover:bg-slate-50 transition-all group rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-3 rounded-2xl group-hover:scale-110 transition-transform">
                    <Users className="w-6 h-6 text-blue-700" />
                  </div>
                  <div>
                    <span className="font-black text-slate-900 uppercase tracking-tight block">My Farmers</span>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">View Plots & Health</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
              </Card>
            </Link>

            <Link href="/advisor/queries">
              <Card className="p-6 flex items-center justify-between border-none shadow-lg shadow-slate-200/50 hover:shadow-xl hover:bg-slate-50 transition-all group rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="bg-amber-100 p-3 rounded-2xl group-hover:scale-110 transition-transform">
                    <MessageSquare className="w-6 h-6 text-amber-700" />
                  </div>
                  <div>
                    <span className="font-black text-slate-900 uppercase tracking-tight block">Farmer Queries</span>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Reply & Resolve</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
              </Card>
            </Link>

            <Link href="/advisor/visits">
              <Card className="p-6 flex items-center justify-between border-none shadow-lg shadow-slate-200/50 hover:shadow-xl hover:bg-slate-50 transition-all group rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-3 rounded-2xl group-hover:scale-110 transition-transform">
                    <MapPin className="w-6 h-6 text-green-700" />
                  </div>
                  <div>
                    <span className="font-black text-slate-900 uppercase tracking-tight block">Field Visits</span>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Log & Track Visits</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
              </Card>
            </Link>

            <Card className="p-6 flex items-center justify-between border-none shadow-lg shadow-slate-200/50 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <AlertTriangle className="w-20 h-20" />
              </div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="bg-red-500/20 p-3 rounded-2xl group-hover:scale-110 transition-transform">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <span className="font-black uppercase tracking-tight block">Overdue Queries</span>
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{stats?.overdueQueries || 0} require action</span>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
