"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Filter,
  Loader2,
  MapPin,
  Search,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";

export default function PmFarmersPage() {
  const [farmers, setFarmers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState<any | null>(null);
  const [advisors, setAdvisors] = useState<any[]>([]);
  const [assigning, setAssigning] = useState(false);

  const fetchAdvisors = async () => {
    try {
      const res = await fetch("/api/pm/users"); // This returns all users under PM
      const data = await res.json();
      if (Array.isArray(data)) {
        setAdvisors(data.filter(u => u.role === "advisor"));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchFarmers = async () => {
    try {
      const res = await fetch("/api/pm/farmers");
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
    fetchAdvisors();
  }, []);

  const filteredFarmers = farmers.filter(f => {
    const matchesSearch = f.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.plots?.[0]?.location_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || f.status?.toLowerCase() === statusFilter.toLowerCase();
    
    const isAssigned = !!f.advisor_id;
    const matchesAssignment = assignmentFilter === "all" || 
                              (assignmentFilter === "assigned" && isAssigned) || 
                              (assignmentFilter === "unassigned" && !isAssigned);

    return matchesSearch && matchesStatus && matchesAssignment;
  });

  const stats = {
    total: farmers.length,
    healthy: farmers.filter(f => f.status === "Healthy").length,
    atRisk: farmers.filter(f => f.status !== "Healthy").length,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Healthy": return "bg-green-100 text-green-800 border-green-200";
      case "Incomplete": return "bg-amber-100 text-amber-800 border-amber-200";
      case "Critical": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const getHealthColor = (health: number) => {
    if (health >= 80) return "text-green-600";
    if (health >= 50) return "text-amber-600";
    return "text-red-600";
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-green-600" />
            Farmer Status Tracker
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Real-time health & advisor monitoring</p>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, village or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 bg-white shadow-sm transition-all text-slate-900 font-medium"
            />
          </div>
          <div className="flex gap-3 w-full md:w-auto">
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
            <select
              value={assignmentFilter}
              onChange={(e) => setAssignmentFilter(e.target.value)}
              className="w-full md:w-auto bg-white border border-slate-200 text-slate-600 px-5 py-4 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Advisors</option>
              <option value="assigned">Assigned</option>
              <option value="unassigned">Unassigned</option>
            </select>
          </div>
        </div>

        {/* Farmer Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
              <Activity className="w-6 h-6 text-green-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <p className="text-slate-500 font-bold text-lg animate-pulse">Syncing Farmer Data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFarmers.map((farmer) => {
              const isExpanded = expandedId === farmer.id;
              const plot = farmer.plots?.[0];

              return (
                <Card
                  key={farmer.id}
                  className={cn(
                    "overflow-hidden transition-all duration-300 border-none shadow-lg shadow-slate-200/60 hover:shadow-xl hover:-translate-y-1",
                    isExpanded && "ring-2 ring-green-500/20 md:col-span-2 lg:col-span-2"
                  )}
                >
                  <div
                    className="p-5 cursor-pointer bg-white"
                    onClick={() => setExpandedId(isExpanded ? null : farmer.id)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <h3 className="font-black text-slate-900 text-xl leading-tight">{farmer.full_name}</h3>
                        <div className="flex items-center text-slate-500 text-sm font-bold">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-green-600" />
                          {plot?.location_name || "Village Not Set"}
                        </div>
                      </div>
                      <span className={cn(
                        "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter border-2",
                        getStatusColor(farmer.status)
                      )}>
                        {farmer.status}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Health Indicator */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <span>Plot Info</span>
                          <span className={getHealthColor(farmer.health)}>{farmer.health}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              "h-full transition-all duration-1000 ease-out",
                              farmer.health >= 80 ? "bg-green-500" : farmer.health >= 50 ? "bg-amber-500" : "bg-red-500"
                            )}
                            style={{ width: `${farmer.health}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                        <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                          <Users className="w-3.5 h-3.5" />
                          {farmer.advisor_name}
                        </div>
                        <div className="text-slate-400">
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="p-6 bg-slate-50/50 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-4 duration-300">
                      <div className="space-y-4">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Cultivation Details</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Variety</p>
                            <p className="text-sm font-black text-slate-800">{plot?.crop_variety || "N/A"}</p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Area</p>
                            <p className="text-sm font-black text-slate-800">{plot?.size_acres || "0"} Acres</p>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm col-span-2">
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Plantation Date</p>
                            <p className="text-sm font-black text-slate-800 flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-green-600" />
                              {plot?.plantation_date ? new Date(plot.plantation_date).toLocaleDateString() : "Not Recorded"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Management</h4>
                        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-slate-600">Assigned Advisor</span>
                            <span className="px-2 py-1 bg-green-50 text-green-700 rounded-lg text-[10px] font-black">{farmer.advisor_name}</span>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedFarmer(farmer);
                              setIsAssignModalOpen(true);
                            }}
                            className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 group"
                          >
                            Reassign Advisor
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
            {filteredFarmers.length === 0 && (
              <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-black text-slate-800">No Farmers Found</h3>
                <p className="text-slate-500 font-medium">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Assignment Modal (Reused Logic) */}
      {isAssignModalOpen && selectedFarmer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <Card className="w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
              <div>
                <h2 className="font-bold text-slate-800 text-lg uppercase tracking-tight">Reassign Advisor</h2>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Farmer: {selectedFarmer.full_name}</p>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors bg-white p-1 rounded-full border border-slate-100"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 max-h-[400px] overflow-y-auto space-y-2">
              {advisors.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm font-bold uppercase tracking-widest italic">
                  No advisors found.
                </div>
              ) : (
                advisors.map(advisor => (
                  <button
                    key={advisor.id}
                    onClick={async () => {
                      setAssigning(true);
                      try {
                        const res = await fetch("/api/pm/users/assign", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            farmerId: selectedFarmer.id,
                            advisorId: advisor.id
                          })
                        });
                        if (!res.ok) throw new Error("Failed to assign");
                        setIsAssignModalOpen(false);
                        fetchFarmers();
                      } catch (e: any) {
                        alert(e.message);
                      } finally {
                        setAssigning(false);
                      }
                    }}
                    disabled={assigning}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between group ${selectedFarmer.advisor_id === advisor.id
                        ? "border-green-500 bg-green-50 ring-2 ring-green-500/20 shadow-lg shadow-green-100"
                        : "border-slate-100 hover:border-green-300 hover:bg-slate-50"
                      }`}
                  >
                    <div>
                      <div className="font-black text-sm text-slate-800 uppercase tracking-tight">{advisor.full_name}</div>
                      <div className="text-[10px] text-slate-400 font-bold">{advisor.phone_number}</div>
                    </div>
                    {selectedFarmer.advisor_id === advisor.id && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                  </button>
                ))
              )}
            </div>

            <div className="p-4 border-t border-slate-50 flex justify-end">
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-xs font-black text-slate-400 hover:text-slate-800 px-6 py-2 uppercase tracking-widest transition-colors"
              >
                Cancel
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

