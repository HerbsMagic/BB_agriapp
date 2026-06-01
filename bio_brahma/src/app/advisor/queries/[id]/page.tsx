"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Send,
  Loader2,
  CheckCircle,
  Camera,
  X,
  User,
  ImageIcon,
  ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChatWindow } from "@/components/chat/ChatWindow";

interface QueryThread {
  id: string;
  farmerName: string;
  status: "pending" | "resolved";
  messages: Record<string, unknown>[];
}

export default function AdvisorQueryThreadPage() {
  const params = useParams();
  const router = useRouter();
  const queryId = params.id as string;

  const [query, setQuery] = useState<QueryThread | null>(null);
  const [loading, setLoading] = useState(true);
  const [isResolving, setIsResolving] = useState(false);
  const [myId, setMyId] = useState<string | null>(null);

  const fetchThread = async () => {
    try {
      const res = await fetch("/api/advisor/queries");
      const data = await res.json();
      if (data.userId) setMyId(data.userId);
      const found = data.queries?.find((q: QueryThread) => q.id === queryId);
      setQuery(found || null);
    } catch (err) {
      console.error("Error fetching thread:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThread();
    const interval = setInterval(fetchThread, 5000);
    return () => clearInterval(interval);
  }, [queryId]);

  const handleSendMessage = async (formData: FormData) => {
    formData.append("queryId", queryId);
    formData.append("resolve", isResolving.toString());

    const res = await fetch("/api/advisor/queries", {
      method: "POST",
      body: formData
    });
    const data = await res.json();
    if (data.success) {
      setIsResolving(false);
      fetchThread();
    } else {
      throw new Error(data.error || "Failed to send");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
        <p className="text-slate-500 font-bold animate-pulse">Loading Conversation...</p>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <p className="text-slate-500 font-bold">Query not found.</p>
        <Link href="/advisor/queries" className="text-green-600 font-bold underline">← Back to Queries</Link>
      </div>
    );
  }

  const header = (
    <div className="w-full bg-[#1e4632] text-white p-4 pr-6 flex items-center justify-between shadow-lg">
      <div className="flex items-center gap-3">
        <Link href="/advisor/queries" className="p-1 hover:bg-white/10 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center border border-white/20">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight">{query.farmerName}</h1>
            <p className={cn(
              "text-[10px] font-bold uppercase tracking-widest",
              query.status === "pending" ? "text-amber-200" : "text-green-200"
            )}>
              {query.status === "pending" ? "Open Query" : "Resolved"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const footer = query.status === "pending" ? (
    <div className="flex items-center gap-2 px-2 py-1">
      <label className="flex items-center gap-2 cursor-pointer group">
        <input 
          type="checkbox" 
          checked={isResolving}
          onChange={(e) => setIsResolving(e.target.checked)}
          className="w-4 h-4 rounded border-slate-300 text-green-600 focus:ring-green-500 cursor-pointer"
        />
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-slate-800 transition-colors">
          Mark as Resolved
        </span>
      </label>
    </div>
  ) : (
    <div className="flex items-center justify-center gap-2 text-green-700 font-black uppercase tracking-widest text-xs py-2 bg-green-50 rounded-xl">
      <CheckCircle className="w-4 h-4" />
      This query has been resolved
    </div>
  );

  return (
    <ChatWindow
      messages={query.messages || []}
      currentUserId={myId}
      onSendMessage={handleSendMessage}
      header={header}
      footer={footer}
    />
  );
}
