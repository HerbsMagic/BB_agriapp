"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { 
  Users, 
  MessageSquare, 
  AlertCircle, 
  Map, 
  Bell, 
  Search, 
  Loader2, 
  ArrowUpRight, 
  TrendingUp,
  RefreshCw, 
  Phone,
  ChevronDown,
  MapPin
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function PmAdvisorsPage() {
  const [advisors, setAdvisors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [overdueFilter, setOverdueFilter] = useState("all");
  const [selectedAdvisor, setSelectedAdvisor] = useState<any | null>(null);
  const [advisorFarmers, setAdvisorFarmers] = useState<any[]>([]);
  const [fetchingFarmers, setFetchingFarmers] = useState(false);

  const fetchAdvisorFarmers = async (advisorId: string) => {
    setFetchingFarmers(true);
    try {
      const res = await fetch("/api/pm/farmers");
      const data = await res.json();
      if (Array.isArray(data)) {
        setAdvisorFarmers(data.filter(f => f.advisor_id === advisorId));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFetchingFarmers(false);
    }
  };

  const fetchAdvisors = async () => {
    try {
      const res = await fetch("/api/pm/advisors");
      const data = await res.json();
      if (Array.isArray(data)) {
        setAdvisors(data);
      }
    } catch (error) {
      console.error("Error fetching advisors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisors();
  }, []);

  const filteredAdvisors = advisors.filter(a => {
    const matchesSearch = a.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const hasOverdue = a.overdueQueries > 0;
    const matchesOverdue = overdueFilter === "all" || 
                           (overdueFilter === "overdue" && hasOverdue) ||
                           (overdueFilter === "clear" && !hasOverdue);
    
    return matchesSearch && matchesOverdue;
  });

  const totalVisits = advisors.reduce((acc, a) => acc + a.visitsCompleted, 0);
  const scheduledVisits = advisors.reduce((acc, a) => acc + a.visitsTotal, 0);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20 md:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-green-600" />
            Advisor Performance Tracker
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Real-time activity & farmer support metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
            onClick={() => fetchAdvisors()}
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search advisor by name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 bg-white shadow-sm transition-all text-slate-900 font-medium"
            />
          </div>
          <select
            value={overdueFilter}
            onChange={(e) => setOverdueFilter(e.target.value)}
            className="w-full md:w-auto bg-white border border-slate-200 text-slate-600 px-5 py-4 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Advisors</option>
            <option value="overdue">Has Overdue Queries</option>
            <option value="clear">No Overdue Queries</option>
          </select>
        </div>

        {/* Advisor Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
            <p className="text-slate-500 font-bold text-lg animate-pulse">Syncing Advisor Stats...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-6">
            {filteredAdvisors.map((advisor) => {
              const hasOverdue = advisor.overdueQueries > 0;
              const visitCompletion = advisor.visitsTotal > 0 ? (advisor.visitsCompleted / advisor.visitsTotal) * 100 : 0;

              return (
                <Card key={advisor.id} className="p-6 border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all group border-l-4 border-slate-200 hover:border-green-500">
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                      <h3 className="font-black text-slate-900 text-xl leading-tight group-hover:text-green-700 transition-colors">{advisor.full_name}</h3>
                      <div className="flex items-center text-slate-500 text-sm font-bold">
                        <Phone className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {advisor.phone_number}
                      </div>
                    </div>
                    <button
                      className={cn(
                        "flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95",
                        hasOverdue
                          ? "bg-red-50 text-red-700 shadow-sm shadow-red-100"
                          : "bg-slate-100 text-slate-600"
                      )}
                      onClick={() => alert(`Reminder sent to ${advisor.full_name}`)}
                    >
                      <Bell className="w-3.5 h-3.5" />
                      Remind
                    </button>
                  </div>

                  {/* Activity Stats Section */}
                  <div className="grid grid-cols-2 gap-4 mb-2">
                    <button 
                      onClick={() => {
                        setSelectedAdvisor(advisor);
                        fetchAdvisorFarmers(advisor.id);
                      }}
                      className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left hover:bg-green-50 hover:border-green-200 transition-all group/stat"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-green-600 group-hover/stat:scale-110 transition-transform" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Farmers Managed</span>
                      </div>
                      <p className="text-2xl font-black text-slate-900">{advisor.farmersAssigned}</p>
                    </button>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="w-4 h-4 text-blue-600" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Queries</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <p className="text-2xl font-black text-slate-900">{advisor.pendingQueries}</p>
                        {hasOverdue && (
                          <span className="text-red-600 text-[10px] font-black flex items-center gap-0.5">
                            <AlertCircle className="w-3 h-3" />
                            {advisor.overdueQueries} Overdue
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Visit Performance Bar */}
                  <div className="space-y-2 mt-4">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Map className="w-3 h-3" />
                        Plot Visits Completed
                      </span>
                      <span className="text-slate-900">{advisor.visitsCompleted} / {advisor.visitsTotal}</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={cn(
                          "h-full transition-all duration-1000 ease-out",
                          visitCompletion >= 80 ? "bg-green-500" : visitCompletion >= 50 ? "bg-amber-500" : "bg-red-500"
                        )}
                        style={{ width: `${visitCompletion}%` }}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Advisor Farmers Modal */}
      {selectedAdvisor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <Card className="w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden rounded-3xl">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <div>
                <h2 className="font-black text-slate-900 text-xl tracking-tight uppercase">Managed Farmers</h2>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Under: {selectedAdvisor.full_name}</p>
              </div>
              <button 
                onClick={() => setSelectedAdvisor(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 p-2 rounded-full"
              >
                <ChevronDown className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-4 max-h-[450px] overflow-y-auto bg-slate-50/50 space-y-3">
              {fetchingFarmers ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fetching list...</p>
                </div>
              ) : advisorFarmers.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No farmers assigned yet.</p>
                </div>
              ) : (
                advisorFarmers.map(farmer => (
                  <div 
                    key={farmer.id}
                    className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-green-300 transition-all"
                  >
                    <div>
                      <div className="font-black text-slate-800 text-sm uppercase tracking-tight">{farmer.full_name}</div>
                      <div className="text-[10px] text-slate-400 font-bold flex items-center mt-1">
                        <MapPin className="w-3 h-3 mr-1 text-green-600" />
                        {farmer.plots?.[0]?.location_name || "Location Not Set"}
                      </div>
                    </div>
                    <div className={cn(
                      "px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter border",
                      farmer.status === "Healthy" ? "bg-green-50 text-green-700 border-green-100" : "bg-amber-50 text-amber-700 border-amber-100"
                    )}>
                      {farmer.status}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setSelectedAdvisor(null)}
                className="text-xs font-black text-slate-900 bg-slate-100 hover:bg-slate-200 px-6 py-3 rounded-xl uppercase tracking-widest transition-all"
              >
                Close
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

