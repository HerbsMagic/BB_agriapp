"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import {
  MessageSquare,
  Search,
  Loader2,
  AlertCircle,
  CheckCircle,
  Clock,
  ImageIcon,
  ChevronRight,
  RefreshCw,
  Inbox
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface QueryItem {
  id: string;
  farmerName: string;
  lastMessage: string;
  lastMessageTime: string;
  messageCount: number;
  hasMedia: boolean;
  status: "pending" | "resolved";
}

interface QueryData {
  queries: QueryItem[];
  stats: { open: number; resolved: number; total: number };
  userId?: string;
}

export default function AdvisorQueriesPage() {
  const [data, setData] = useState<QueryData>({ queries: [], stats: { open: 0, resolved: 0, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "resolved">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchQueries = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/advisor/queries");
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setData(json);
      }
    } catch (err: unknown) {
      console.error("Error fetching queries:", err);
      setError(err instanceof Error ? err.message : "Failed to load queries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueries();
  }, []);

  const filteredQueries = (data?.queries || [])
    .filter((q: QueryItem) => {
      if (filter === "pending") return q.status === "pending";
      if (filter === "resolved") return q.status === "resolved";
      return true;
    })
    .filter((q: QueryItem) =>
      q.farmerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffHrs = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffHrs < 1) return `${Math.floor(diffHrs * 60)}m ago`;
    if (diffHrs < 24) return `${Math.floor(diffHrs)}h ago`;
    if (diffHrs < 48) return "Yesterday";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20 md:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-green-600" />
            Farmer Queries
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">
            {data.stats.open} open · {data.stats.resolved} resolved
          </p>
        </div>
        <button
          className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
          onClick={fetchQueries}
        >
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          Refresh
        </button>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-6 max-w-3xl mx-auto w-full">
        {/* Search + Filter */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by farmer name or message..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 bg-white shadow-sm transition-all text-slate-900 font-medium"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "pending", "resolved"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  filter === f
                    ? "bg-[#1e4632] text-white shadow-lg"
                    : "bg-white text-slate-400 border border-slate-200 hover:bg-slate-50"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Query List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
            <p className="text-slate-500 font-bold text-lg animate-pulse">Loading Queries...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <AlertCircle className="w-12 h-12 text-red-500" />
            <p className="text-red-500 font-bold text-lg">{error}</p>
            <button 
              onClick={fetchQueries}
              className="px-6 py-2 bg-[#1e4632] text-white rounded-xl font-bold uppercase tracking-widest active:scale-95 transition-all"
            >
              Retry
            </button>
          </div>
        ) : filteredQueries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Inbox className="w-16 h-16 text-slate-200" />
            <p className="text-slate-400 font-bold text-lg uppercase tracking-widest">No queries found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredQueries.map((query: QueryItem) => (
              <Link key={query.id} href={`/advisor/queries/${query.id}`}>
                <Card className={cn(
                  "p-4 md:p-5 border-none shadow-md hover:shadow-xl transition-all group cursor-pointer mb-3",
                  query.status === "pending"
                    ? "border-l-4 border-amber-400 bg-white"
                    : "border-l-4 border-green-400 bg-white"
                )}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight truncate">
                          {query.farmerName}
                        </h3>
                        {query.status === "pending" ? (
                          <span className="flex items-center gap-0.5 text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100 shrink-0">
                            <Clock className="w-2.5 h-2.5" /> OPEN
                          </span>
                        ) : (
                          <span className="flex items-center gap-0.5 text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-lg border border-green-100 shrink-0">
                            <CheckCircle className="w-2.5 h-2.5" /> RESOLVED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-medium truncate leading-relaxed">
                        {query.lastMessage}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        <span>{formatTime(query.lastMessageTime)}</span>
                        <span>·</span>
                        <span>{query.messageCount} messages</span>
                        {query.hasMedia && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-0.5"><ImageIcon className="w-2.5 h-2.5" /> Media</span>
                          </>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform shrink-0 mt-1" />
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
