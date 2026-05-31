"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import {
  BarChart3,
  Users,
  Globe,
  Clock,
  UserPlus,
  TrendingUp,
  Activity,
  Loader2,
  ArrowUpRight,
  Zap,
  Eye,
  LogIn,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyLogin {
  date: string;
  count: number;
}

interface RecentActivity {
  type: string;
  page: string;
  time: string;
  userName: string;
}

interface AnalyticsData {
  totalUsersLanded: number;
  homepageVisitors: number;
  dailyLogins: DailyLogin[];
  totalLoginsLast7Days: number;
  avgEngagementMinutes: number;
  totalOnboarded: number;
  onboardedFarmers: number;
  onboardedAdvisors: number;
  recentActivity: RecentActivity[];
  peakHour: string;
  peakHourCount: number;
}

export default function PmAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/pm/analytics");
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setData(json);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffHrs < 48) return "Yesterday";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case "login": return <LogIn className="w-3.5 h-3.5 text-green-500" />;
      case "page_visit": return <Eye className="w-3.5 h-3.5 text-blue-500" />;
      default: return <Activity className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const getPageLabel = (page: string) => {
    const labels: Record<string, string> = {
      "/": "Homepage",
      "/login": "Login Page",
      "/signup": "Signup Page",
      "/farmer/dashboard": "Farmer Dashboard",
      "/advisor/dashboard": "Advisor Dashboard",
      "/pm/dashboard": "PM Dashboard",
      "/pm/analytics": "PM Analytics",
      "/farmer/reminders": "Reminders",
      "/farmer/inputs": "Farmer Inputs",
      "/farmer/insights": "Farmer Insights",
      "/advisor/queries": "Advisor Queries",
      "/advisor/visits": "Advisor Visits",
      "/advisor/farmers": "Advisor Farmers",
      "/pm/farmers": "PM Farmers",
      "/pm/advisors": "PM Advisors",
      "/pm/issues": "PM Issues",
      "/pm/users": "PM Users",
    };
    return labels[page] || page;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
        <p className="text-slate-500 font-bold animate-pulse">Loading Analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <p className="text-red-500 font-bold text-lg">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="px-6 py-2 bg-[#1e4632] text-white rounded-xl font-bold uppercase tracking-widest active:scale-95 transition-all"
        >
          Retry
        </button>
      </div>
    );
  }

  // Calculate max for chart scaling
  const maxDailyLogin = Math.max(...(data?.dailyLogins || []).map(d => d.count), 1);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20 md:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-green-600" />
            Analytics
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">
            User engagement & activity insights
          </p>
        </div>
        <button
          className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
          onClick={fetchAnalytics}
        >
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          Refresh
        </button>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        
        {/* ─── KPI Cards ─── */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          {/* Total Users Landed */}
          <Card className="p-5 md:p-6 border-none shadow-xl shadow-slate-200/50 bg-gradient-to-br from-slate-900 to-slate-800 text-white relative overflow-hidden group col-span-1">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
              <Globe className="w-14 h-14" />
            </div>
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Landed</p>
            <h2 className="text-3xl md:text-4xl font-black">{data?.totalUsersLanded || 0}</h2>
            <p className="text-[9px] md:text-xs text-slate-500 font-bold mt-2 uppercase tracking-wider">Last 30 days</p>
          </Card>

          {/* Homepage Visitors */}
          <Card className="p-5 md:p-6 border-none shadow-xl shadow-blue-100/50 bg-white relative overflow-hidden group border-l-4 border-blue-500 col-span-1">
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-110 transition-transform text-blue-600">
              <Eye className="w-14 h-14" />
            </div>
            <p className="text-[9px] md:text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Homepage</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900">{data?.homepageVisitors || 0}</h2>
            <p className="text-[9px] md:text-xs text-slate-400 font-bold mt-2 uppercase tracking-wider">Visitors</p>
          </Card>

          {/* Logins (7 days) */}
          <Card className="p-5 md:p-6 border-none shadow-xl shadow-green-100/50 bg-gradient-to-br from-green-600 to-green-700 text-white relative overflow-hidden group col-span-1">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
              <LogIn className="w-14 h-14" />
            </div>
            <p className="text-[9px] md:text-[10px] font-black text-green-100 uppercase tracking-widest mb-1">Logins</p>
            <h2 className="text-3xl md:text-4xl font-black">{data?.totalLoginsLast7Days || 0}</h2>
            <p className="text-[9px] md:text-xs text-green-100/60 font-bold mt-2 uppercase tracking-wider">Last 7 days</p>
          </Card>

          {/* Avg Engagement */}
          <Card className="p-5 md:p-6 border-none shadow-xl shadow-amber-100/50 bg-white relative overflow-hidden group border-l-4 border-amber-500 col-span-1">
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-110 transition-transform text-amber-600">
              <Clock className="w-14 h-14" />
            </div>
            <p className="text-[9px] md:text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Avg Session</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900">
              {data?.avgEngagementMinutes || 0}
              <span className="text-lg font-bold text-slate-400 ml-1">min</span>
            </h2>
            <p className="text-[9px] md:text-xs text-slate-400 font-bold mt-2 uppercase tracking-wider">Engagement</p>
          </Card>

          {/* Onboarded */}
          <Card className="p-5 md:p-6 border-none shadow-xl shadow-purple-100/50 bg-white relative overflow-hidden group border-l-4 border-purple-500 col-span-2 lg:col-span-1">
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-110 transition-transform text-purple-600">
              <UserPlus className="w-14 h-14" />
            </div>
            <p className="text-[9px] md:text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">Onboarded</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900">{data?.totalOnboarded || 0}</h2>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {data?.onboardedFarmers || 0} farmers
              </span>
              <span className="text-slate-200">·</span>
              <span className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {data?.onboardedAdvisors || 0} advisors
              </span>
            </div>
          </Card>
        </section>

        {/* ─── Charts + Activity Feed Row ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Daily Logins Chart */}
          <Card className="lg:col-span-2 p-6 md:p-8 border-none shadow-xl shadow-slate-200/50 bg-white">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  Daily Logins
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-1">Last 7 days</p>
              </div>
              <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1.5 rounded-xl">
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-wider">
                  {data?.totalLoginsLast7Days || 0} total
                </span>
              </div>
            </div>

            {/* Bar Chart — Pure CSS */}
            <div className="flex items-end justify-between gap-2 md:gap-4 h-48 md:h-56 px-2">
              {(data?.dailyLogins || []).map((day, i) => {
                const heightPct = maxDailyLogin > 0 ? (day.count / maxDailyLogin) * 100 : 0;
                const isToday = i === (data?.dailyLogins?.length || 0) - 1;
                const dayLabel = new Date(day.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short" });
                const dateLabel = new Date(day.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group">
                    {/* Count label */}
                    <span className={cn(
                      "text-xs font-black transition-all",
                      isToday ? "text-green-600" : "text-slate-400 group-hover:text-slate-700"
                    )}>
                      {day.count}
                    </span>
                    {/* Bar */}
                    <div className="w-full flex items-end justify-center" style={{ height: "100%" }}>
                      <div
                        className={cn(
                          "w-full max-w-[48px] rounded-t-xl transition-all duration-500 ease-out group-hover:opacity-100",
                          isToday
                            ? "bg-gradient-to-t from-green-600 to-green-400 shadow-lg shadow-green-200"
                            : "bg-gradient-to-t from-slate-300 to-slate-200 group-hover:from-green-500 group-hover:to-green-300"
                        )}
                        style={{
                          height: `${Math.max(heightPct, 4)}%`,
                          minHeight: "4px",
                        }}
                      />
                    </div>
                    {/* Day label */}
                    <div className="text-center">
                      <p className={cn(
                        "text-[10px] font-black uppercase tracking-widest",
                        isToday ? "text-green-600" : "text-slate-400"
                      )}>
                        {dayLabel}
                      </p>
                      <p className="text-[8px] text-slate-300 font-bold">{dateLabel}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Session Insights + Peak Hour */}
          <div className="space-y-6">
            {/* Peak Usage */}
            <Card className="p-6 border-none shadow-xl shadow-slate-200/50 bg-gradient-to-br from-amber-500 to-orange-500 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Zap className="w-20 h-20" />
              </div>
              <p className="text-[10px] font-black text-amber-100 uppercase tracking-widest mb-2">Peak Usage</p>
              <h3 className="text-3xl font-black">{data?.peakHour || "N/A"}</h3>
              <p className="text-xs text-amber-100/70 font-bold mt-2 uppercase tracking-wider">
                {data?.peakHourCount || 0} visits at peak
              </p>
            </Card>

            {/* Onboarded Breakdown */}
            <Card className="p-6 border-none shadow-xl shadow-slate-200/50 bg-white">
              <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-400" />
                Onboarded Breakdown
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Farmers</span>
                  <span className="text-lg font-black text-slate-900">{data?.onboardedFarmers || 0}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-400 h-2.5 rounded-full transition-all duration-700"
                    style={{
                      width: `${data?.totalOnboarded ? ((data.onboardedFarmers || 0) / data.totalOnboarded) * 100 : 0}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Advisors</span>
                  <span className="text-lg font-black text-slate-900">{data?.onboardedAdvisors || 0}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-400 h-2.5 rounded-full transition-all duration-700"
                    style={{
                      width: `${data?.totalOnboarded ? ((data.onboardedAdvisors || 0) / data.totalOnboarded) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* ─── Recent Activity Feed ─── */}
        <Card className="p-6 md:p-8 border-none shadow-xl shadow-slate-200/50 bg-white">
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-slate-400" />
            Recent Activity
          </h2>
          {(data?.recentActivity || []).length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 font-bold text-sm uppercase tracking-wider">No recent activity tracked yet</p>
              <p className="text-slate-300 text-xs mt-1">Activity will appear here as users interact with the app</p>
            </div>
          ) : (
            <div className="space-y-1">
              {(data?.recentActivity || []).map((activity, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 py-3 px-4 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-md transition-all shrink-0">
                    {getEventIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {activity.userName}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium truncate">
                      {activity.type === "login" ? "Logged in" : `Visited ${getPageLabel(activity.page)}`}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider shrink-0">
                    {formatTime(activity.time)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
