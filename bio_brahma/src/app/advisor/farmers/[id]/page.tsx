"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Phone,
  Sprout,
  CalendarClock,
  MessageSquare,
  StickyNote,
  Send,
  Plus,
  Calendar,
  Ruler,
  Trees,
  ExternalLink
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface FarmerPlot {
  location_name?: string;
  size_acres?: number;
  crop_variety?: string;
  plantation_date?: string;
  latitude?: number;
  longitude?: number;
}

interface FarmerDetail {
  id: string;
  full_name: string;
  phone_number: string;
  status: string;
  health: number;
  daysToHarvest: string | number;
  pendingQueries: number;
  plot?: FarmerPlot;
}

interface Note {
  id: string;
  note_text: string;
  created_at: string;
}

export default function FarmerDetailPage() {
  const params = useParams();
  const farmerId = params.id as string;

  const [farmer, setFarmer] = useState<FarmerDetail | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [addingNote, setAddingNote] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch farmer details
        const farmersRes = await fetch("/api/advisor/farmers");
        const farmersData = await farmersRes.json();
        if (Array.isArray(farmersData)) {
          const found = farmersData.find((f: FarmerDetail) => f.id === farmerId);
          setFarmer(found || null);
        }

        // Fetch notes
        const notesRes = await fetch(`/api/advisor/notes?farmer_id=${farmerId}`);
        const notesData = await notesRes.json();
        if (Array.isArray(notesData)) {
          setNotes(notesData);
        }
      } catch (err) {
        console.error("Error fetching farmer detail:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [farmerId]);

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      const res = await fetch("/api/advisor/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farmer_id: farmerId, note_text: noteText })
      });
      const data = await res.json();
      if (data.success && data.note) {
        setNotes([data.note, ...notes]);
        setNoteText("");
        setShowNoteForm(false);
      }
    } catch (err) {
      console.error("Error adding note:", err);
    } finally {
      setAddingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
        <p className="text-slate-500 font-bold animate-pulse">Loading Farmer Details...</p>
      </div>
    );
  }

  if (!farmer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <p className="text-slate-500 font-bold">Farmer not found.</p>
        <Link href="/advisor/farmers" className="text-green-600 font-bold underline">← Back to Farmers</Link>
      </div>
    );
  }

  const plot = farmer.plot;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 md:px-8 py-5 shadow-sm flex items-center gap-4">
        <Link href="/advisor/farmers" className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">{farmer.full_name}</h1>
          <div className="flex items-center gap-3 text-xs text-slate-500 font-bold mt-0.5">
            <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{farmer.phone_number}</span>
            <span className={cn(
              "px-2 py-0.5 rounded-lg text-[9px] font-black uppercase border",
              farmer.status === "Healthy" ? "bg-green-50 text-green-700 border-green-100" :
                farmer.status === "Incomplete" ? "bg-amber-50 text-amber-700 border-amber-100" :
                  "bg-red-50 text-red-700 border-red-100"
            )}>
              {farmer.status}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 space-y-6 max-w-3xl mx-auto w-full">

        {/* Plot Info Card */}
        <Card className="p-6 border-none shadow-xl shadow-slate-200/50 space-y-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Trees className="w-4 h-4 text-green-600" />
            Plot Information
          </h2>

          {plot ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <MapPin className="w-4 h-4 text-green-600 mb-2" />
                <p className="text-[10px] font-bold text-slate-400 uppercase">Location</p>
                <p className="text-sm font-black text-slate-800 leading-tight mt-1">{plot.location_name || "Not set"}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <Ruler className="w-4 h-4 text-blue-500 mb-2" />
                <p className="text-[10px] font-bold text-slate-400 uppercase">Plot Size</p>
                <p className="text-sm font-black text-slate-800 mt-1">{plot.size_acres || "N/A"} Acres</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <Sprout className="w-4 h-4 text-green-600 mb-2" />
                <p className="text-[10px] font-bold text-slate-400 uppercase">Crop Variety</p>
                <p className="text-sm font-black text-slate-800 mt-1">{plot.crop_variety || "Not set"}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <Calendar className="w-4 h-4 text-orange-500 mb-2" />
                <p className="text-[10px] font-bold text-slate-400 uppercase">Plantation Date</p>
                <p className="text-sm font-black text-slate-800 mt-1">
                  {plot.plantation_date
                    ? new Date(plot.plantation_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                    : "Not set"}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 italic">No plot data available.</p>
          )}

          {plot?.latitude && plot?.longitude && (
            <a
              href={`https://www.google.com/maps?q=${plot.latitude},${plot.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs font-bold text-green-600 hover:text-green-700 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Open in Google Maps
            </a>
          )}
        </Card>

        {/* Health & Harvest Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-5 border-none shadow-lg shadow-green-100/50 bg-gradient-to-br from-green-600 to-green-700 text-white text-center">
            <p className="text-3xl font-black">{farmer.health}%</p>
            <p className="text-[10px] font-bold text-green-100 uppercase tracking-widest mt-1">Health</p>
          </Card>
          <Card className="p-5 border-none shadow-lg shadow-orange-100/50 bg-[#fbe9e7] text-center">
            <p className="text-3xl font-black text-[#d84315]">{farmer.daysToHarvest === "Ready" ? "✓" : `${farmer.daysToHarvest}d`}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Harvest</p>
          </Card>
          <Card className="p-5 border-none shadow-lg shadow-blue-100/50 bg-[#e1f5fe] text-center">
            <p className="text-3xl font-black text-[#0277bd]">{farmer.pendingQueries}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Queries</p>
          </Card>
        </div>

        {/* Quick Action — Reply to Query */}
        {farmer.pendingQueries > 0 && (
          <Link href="/advisor/queries">
            <Card className="p-5 border-none shadow-lg bg-amber-50 border-l-4 border-amber-400 flex items-center justify-between group hover:shadow-xl transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="font-black text-slate-900 text-sm uppercase tracking-tight">{farmer.pendingQueries} Pending Query</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Tap to reply</p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-amber-400 rotate-180 group-hover:translate-x-1 transition-transform" />
            </Card>
          </Link>
        )}

        {/* Private Notes Section */}
        <Card className="p-6 border-none shadow-xl shadow-slate-200/50 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-amber-500" />
              Private Notes
            </h2>
            <button
              onClick={() => setShowNoteForm(!showNoteForm)}
              className="flex items-center gap-1 text-[10px] font-black text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1.5 rounded-xl hover:bg-green-100 transition-colors"
            >
              <Plus className="w-3 h-3" />
              Add Note
            </button>
          </div>

          {/* Add Note Form */}
          {showNoteForm && (
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 animate-in slide-in-from-top-2 duration-200">
              <textarea
                placeholder="Write a private note about this farmer..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 resize-none"
                rows={3}
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => { setShowNoteForm(false); setNoteText(""); }}
                  className="px-4 py-2 text-xs font-black text-slate-400 bg-slate-100 rounded-xl uppercase tracking-widest hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddNote}
                  disabled={addingNote || !noteText.trim()}
                  className="px-4 py-2 text-xs font-black text-white bg-green-600 rounded-xl uppercase tracking-widest flex items-center gap-1 hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {addingNote ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                  Save
                </button>
              </div>
            </div>
          )}

          {/* Notes List */}
          {notes.length === 0 ? (
            <p className="text-sm text-slate-400 italic py-4 text-center">No notes yet. Add your first observation.</p>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {notes.map((note) => (
                <div key={note.id} className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl">
                  <p className="text-sm text-slate-800 leading-relaxed">{note.note_text}</p>
                  <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-widest">
                    {new Date(note.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}
                    {new Date(note.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
