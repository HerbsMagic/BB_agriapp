"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { 
  Users, 
  UserCheck, 
  AlertTriangle, 
  Activity, 
  AlertCircle, 
  MessageSquare, 
  LogOut,
  ChevronRight,
  TrendingUp,
  Loader2,
  LayoutDashboard
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function PmDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/pm/stats");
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
        <p className="text-slate-500 font-bold animate-pulse">Initializing Project Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6 text-green-600" />
            Welcome, {stats?.userName || "Project Manager"}
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Live project overview & performance tracking</p>
        </div>

      </header>

      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        
        {/* Alerts Section */}
        {stats?.recentAlerts?.length > 0 && (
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
                  {stats.recentAlerts.map((alert: string, i: number) => (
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
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 border-none shadow-xl shadow-slate-200/50 bg-slate-900 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Users className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Farmers</p>
            <h2 className="text-4xl font-black">{stats?.totalFarmers || 0}</h2>
            <p className="text-xs text-slate-500 font-bold mt-2 uppercase tracking-wider">Project Reach</p>
          </Card>
          
          <Card className="p-6 border-none shadow-xl shadow-slate-200/50 bg-white relative overflow-hidden group border-l-4 border-blue-500">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-blue-600">
              <UserCheck className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Active Advisors</p>
            <h2 className="text-4xl font-black text-slate-900">{stats?.totalAdvisors || 0}</h2>
            <p className="text-xs text-slate-400 font-bold mt-2 uppercase tracking-wider">Field Support Team</p>
          </Card>
          
          <Card className="p-6 border-none shadow-xl shadow-amber-100/50 bg-white relative overflow-hidden group border-l-4 border-amber-500">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-amber-600">
              <AlertTriangle className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Overdue Queries</p>
            <h2 className="text-4xl font-black text-slate-900">{stats?.overdueQueries || 0}</h2>
            <p className="text-xs text-slate-400 font-bold mt-2 uppercase tracking-wider">Awaiting PM/Advisor Action</p>
          </Card>
          
          <Card className="p-6 border-none shadow-xl shadow-green-100/50 bg-gradient-to-br from-green-600 to-green-700 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-black text-green-100 uppercase tracking-widest mb-1">Project Health</p>
            <h2 className="text-4xl font-black">{stats?.avgHealth || 0}%</h2>
            <p className="text-xs text-green-100/60 font-bold mt-2 uppercase tracking-wider">Avg Plot Readiness</p>
          </Card>
        </section>

        {/* Quick Nav & Backup Mode */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tracker Links */}
          <div className="space-y-4">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-5 h-5 text-slate-400" />
              Management Trackers
            </h2>
            <div className="grid grid-cols-1 gap-4">
              <Link href="/pm/farmers">
                <Card className="p-6 flex items-center justify-between border-none shadow-lg shadow-slate-200/50 hover:shadow-xl hover:bg-slate-50 transition-all group rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-2xl group-hover:scale-110 transition-transform">
                      <Users className="w-6 h-6 text-blue-700" />
                    </div>
                    <div>
                      <span className="font-black text-slate-900 uppercase tracking-tight block">Farmer Status Tracker</span>
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Monitor Plot Health & Progress</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
                </Card>
              </Link>
              <Link href="/pm/advisors">
                <Card className="p-6 flex items-center justify-between border-none shadow-lg shadow-slate-200/50 hover:shadow-xl hover:bg-slate-50 transition-all group rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-2xl group-hover:scale-110 transition-transform">
                      <UserCheck className="w-6 h-6 text-green-700" />
                    </div>
                    <div>
                      <span className="font-black text-slate-900 uppercase tracking-tight block">Advisor Activity Tracker</span>
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Performance & Field Metrics</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
                </Card>
              </Link>
            </div>
          </div>

          {/* Backup Action */}
          <div className="space-y-4">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Direct PM Support (Backup)
            </h2>
            <Card className="p-8 border-none shadow-2xl shadow-slate-200/50 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <MessageSquare className="w-32 h-32" />
              </div>
              <div className="relative z-10">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Unresolved Queries</p>
                <h3 className="text-2xl font-black mb-4 leading-tight">Step in to resolve critical farmer requests.</h3>
                <Link href="/pm/issues">
                  <button className="w-full flex items-center justify-center gap-3 bg-green-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-green-900/20 hover:bg-green-500 transition-all active:scale-[0.98]">
                    <MessageSquare className="w-5 h-5" />
                    Reply to Pending Queries
                  </button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
