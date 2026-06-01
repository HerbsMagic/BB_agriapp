"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import {
  Users,
  Search,
  Loader2,
  Phone,
  MapPin,
  AlertCircle,
  MessageSquare,
  CalendarClock,
  ChevronRight,
  Sprout,
  RefreshCw
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Farmer {
  id: string;
  full_name: string;
  phone_number: string;
  status: string;
  health: number;
  daysToHarvest: string | number;
  pendingQueries: number;
  pendingReminders: number;
  plot?: {
    location_name?: string;
    size_acres?: number;
    crop_variety?: string;
    plantation_date?: string;
    latitude?: number;
    longitude?: number;
  };
}

export default function AdvisorFarmersPage() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchFarmers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/advisor/farmers");
      const data = await res.json();
      if (Array.isArray(data)) {
        setFarmers(data);
      }
    } catch (error) {
      console.error("Error fetching farmers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarmers();
  }, []);

  const filteredFarmers = farmers.filter(f => {
    const matchesSearch = f.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          f.plot?.location_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || f.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20 md:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-green-600" />
            My Farmers
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">{farmers.length} farmers assigned to you</p>
        </div>
        <button
          className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
          onClick={fetchFarmers}
        >
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          Refresh
        </button>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 bg-white shadow-sm transition-all text-slate-900 font-medium"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-auto bg-white border border-slate-200 text-slate-600 px-5 py-4 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Statuses</option>
            <option value="healthy">Healthy</option>
            <option value="incomplete">Incomplete</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        {/* Farmer Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
            <p className="text-slate-500 font-bold text-lg animate-pulse">Loading Farmers...</p>
          </div>
        ) : filteredFarmers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Users className="w-16 h-16 text-slate-200" />
            <p className="text-slate-400 font-bold text-lg uppercase tracking-widest">
              {searchQuery ? "No matching farmers" : "No farmers assigned yet"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            {filteredFarmers.map((farmer) => (
              <Link key={farmer.id} href={`/advisor/farmers/${farmer.id}`}>
                <Card className="p-5 md:p-6 border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all group border-l-4 border-slate-200 hover:border-green-500 cursor-pointer">
                  {/* Top Row */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1">
                      <h3 className="font-black text-slate-900 text-lg leading-tight group-hover:text-green-700 transition-colors uppercase tracking-tight">
                        {farmer.full_name}
                      </h3>
                      <div className="flex items-center text-slate-500 text-xs font-bold gap-3">
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {farmer.phone_number}
                        </span>
                      </div>
                    </div>
                    <div className={cn(
                      "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                      farmer.status === "Healthy" ? "bg-green-50 text-green-700 border-green-100" :
                        farmer.status === "Incomplete" ? "bg-amber-50 text-amber-700 border-amber-100" :
                          "bg-red-50 text-red-700 border-red-100"
                    )}>
                      {farmer.status}
                    </div>
                  </div>

                  {/* Location */}
                  {farmer.plot?.location_name && (
                    <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mb-4">
                      <MapPin className="w-3 h-3 text-green-600" />
                      {farmer.plot.location_name}
                    </div>
                  )}

                  {/* Stats Row */}
                  <div className="grid grid-cols-4 gap-2">
                    <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100">
                      <Sprout className="w-4 h-4 mx-auto text-green-600 mb-1" />
                      <p className="text-sm font-black text-slate-900">{farmer.health}%</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase">Health</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100">
                      <CalendarClock className="w-4 h-4 mx-auto text-orange-500 mb-1" />
                      <p className="text-sm font-black text-slate-900">{farmer.daysToHarvest === "Ready" ? "✓" : farmer.daysToHarvest}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase">Harvest</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100">
                      <MessageSquare className="w-4 h-4 mx-auto text-amber-600 mb-1" />
                      <p className="text-sm font-black text-slate-900">{farmer.pendingQueries}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase">Queries</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100">
                      <AlertCircle className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                      <p className="text-sm font-black text-slate-900">{farmer.pendingReminders}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase">Reminders</p>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-end mt-4 text-[10px] font-black text-green-600 uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                    View Details <ChevronRight className="w-3 h-3 ml-1" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
