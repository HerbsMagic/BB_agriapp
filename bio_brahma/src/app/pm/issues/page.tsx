"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { 
  AlertCircle, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MapPin, 
  User, 
  MessageSquare, 
  Send, 
  Loader2,
  ChevronDown,
  ArrowRight,
  TrendingUp,
  Activity,
  X,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatWindow } from "@/components/chat/ChatWindow";

export default function PmIssuesPage() {
  const [issues, setIssues] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ open: 0, resolved: 0, activeFarmers: 0, totalFarmers: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const fetchIssues = async () => {
    try {
      const res = await fetch("/api/pm/issues");
      const data = await res.json();
      if (data.issues) {
        setIssues(data.issues);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error fetching issues:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);



  const handleSendMessage = async (formData: FormData) => {
    formData.append("queryId", selectedIssue.id);
    // PM cannot resolve queries — only advisors can
    formData.append("resolve", "false");

    try {
      const res = await fetch("/api/pm/issues/resolve", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        setSelectedIssue(null); // Close modal on success
        fetchIssues();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to send reply");
      }
    } catch (error) {
      alert("Failed to send reply");
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.farmerName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          issue.advisorName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || issue.status?.toLowerCase() === statusFilter.toLowerCase();
    const matchesType = typeFilter === "all" || issue.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const uniqueTypes = Array.from(new Set(issues.map(i => i.type)));

  const getSeverityStyles = (status: string) => {
    if (status === "pending") return "bg-red-50 border-red-200 text-red-800 shadow-sm shadow-red-100";
    return "bg-green-50 border-green-200 text-green-800 shadow-sm shadow-green-100";
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20 md:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-red-600" />
            Issue Log & Support
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Manage farmer queries and critical alerts</p>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        
        {/* Live Summary Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 border-none shadow-xl shadow-slate-200/50 bg-slate-900 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Coverage</p>
            <h2 className="text-4xl font-black">{stats.totalFarmers}</h2>
            <p className="text-xs text-slate-500 font-bold mt-2 uppercase tracking-wider">Farmers in project</p>
          </Card>

          <Card className="p-6 border-none shadow-xl shadow-green-100/50 bg-gradient-to-br from-green-600 to-green-700 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-black text-green-100 uppercase tracking-widest mb-1">Resolved Issues</p>
            <h2 className="text-4xl font-black">{stats.resolved}</h2>
            <p className="text-xs text-green-100/60 font-bold mt-2 uppercase tracking-wider">Answered Queries</p>
          </Card>

          <Card className="p-6 border-none shadow-xl shadow-red-100/50 bg-white relative overflow-hidden group border-l-4 border-red-500">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-red-600">
              <AlertCircle className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-1">Open Issues</p>
            <h2 className="text-4xl font-black text-slate-900">{stats.open}</h2>
            <p className="text-xs text-slate-400 font-bold mt-2 uppercase tracking-wider">Awaiting PM Reply</p>
          </Card>
        </section>

        {/* Issues Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
            <p className="text-slate-500 font-bold text-lg animate-pulse">Scanning for Issues...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-slate-400" />
                Recent Support Requests
              </h2>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative w-full sm:w-auto">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search by farmer/advisor..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:w-64 pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 bg-white shadow-sm text-sm"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full sm:w-auto bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                </select>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full sm:w-auto bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">All Issue Types</option>
                  {uniqueTypes.map((type: any) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredIssues.map((issue) => (
                <Card 
                  key={issue.id} 
                  className={cn(
                    "p-6 border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all group flex flex-col justify-between",
                    issue.status === "pending" ? "ring-2 ring-red-500/10" : "opacity-80"
                  )}
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2">
                        {issue.status === "pending" ? (
                          <Clock className="w-5 h-5 text-red-600" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        )}
                        <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight">{issue.type}</h3>
                      </div>
                      <span className={cn("text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border-2", getSeverityStyles(issue.status))}>
                        {issue.status}
                      </span>
                    </div>
                    
                    <div className="bg-slate-50 rounded-2xl p-4 mb-4 border border-slate-100 group-hover:bg-white group-hover:border-slate-200 transition-colors">
                      <p className="text-sm text-slate-700 font-medium line-clamp-3 italic leading-relaxed">
                        "{issue.description}"
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-black">
                          {issue.farmerName[0]}
                        </div>
                        <div>
                          <p className="text-slate-900 uppercase tracking-tight">{issue.farmerName}</p>
                          <p className="text-[10px] text-slate-400 font-bold">{issue.advisorName} (Advisor)</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase">{new Date(issue.createdAt).toLocaleDateString()}</span>
                    </div>

                    <button 
                      onClick={() => setSelectedIssue(issue)}
                      className="w-full py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 group/btn"
                    >
                      {issue.status === "pending" ? "Reply to Query" : "View History"}
                      <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
            
            {filteredIssues.length === 0 && (
              <div className="col-span-full py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100">
                <CheckCircle2 className="w-16 h-16 text-green-200 mx-auto mb-4" />
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Project is Clean</h3>
                <p className="text-slate-400 font-bold text-sm mt-2">No matching issues found!</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Reply Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden rounded-3xl flex flex-col max-h-[90vh] bg-white">
            <ChatWindow
              isModal={true}
              messages={selectedIssue.messages}
              currentUserId={null}
              onSendMessage={handleSendMessage}
              header={
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white text-xl font-black">
                      {selectedIssue.farmerName[0]}
                    </div>
                    <div>
                      <h2 className="font-black text-slate-900 text-xl tracking-tight uppercase">{selectedIssue.farmerName}</h2>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{selectedIssue.type}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedIssue(null)}
                    className="text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 p-2 rounded-full"
                  >
                    <ChevronDown className="w-6 h-6" />
                  </button>
                </div>
              }
              footer={
                selectedIssue.status === "pending" ? (
                  <div className="flex items-center justify-center gap-2 mt-2 px-2 pb-2">
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100">
                      ⚠ Only advisors can close queries
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 text-green-700 font-black uppercase tracking-widest text-xs py-2 bg-green-50 rounded-xl">
                    This query has been resolved
                  </div>
                )
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

