"use client";

import { useState } from "react";
import { ArrowLeft, AppWindow, CheckCircle, MapPin } from "lucide-react";
import Link from "next/link";
import { completeReminder } from "@/app/farmer/actions";
import { useLanguage } from "@/components/LanguageProvider";

type Reminder = {
  id: string;
  type: string;
  title: string;
  title_mr?: string;
  description?: string;
  description_mr?: string;
  due_date: string;
  status: string;
  plot_id: string | null;
};

type Plot = {
  id: string;
  location_name: string;
};

type RemindersClientProps = {
  initialReminders: Reminder[];
  plots: Plot[];
};

export default function RemindersClient({ initialReminders, plots }: RemindersClientProps) {
  const [reminders, setReminders] = useState<Reminder[]>(initialReminders);
  const [filter, setFilter] = useState("pending");
  const [selectedPlotId, setSelectedPlotId] = useState<string>("all");
  const { locale, t } = useLanguage();

  const handleComplete = async (id: string) => {
    try {
      // Optimistic UI update
      setReminders(prev => prev.map(r => r.id === id ? { ...r, status: "completed" } : r));
      await completeReminder(id);
    } catch (error) {
      console.error("Failed to complete reminder", error);
    }
  };

  const getCardStyle = (type: string) => {
    switch (type.toUpperCase()) {
      case "IRRIGATION":
        return "bg-[#e0f7fa] border-l-4 border-[#00bcd4]";
      case "FERTILIZER":
        return "bg-[#e8f5e9] border-l-4 border-[#4caf50]";
      case "TILLER COUNT":
        return "bg-[#e0f2f1] border-l-4 border-[#009688]";
      case "WEATHER ALERT":
        return "bg-[#fff3e0] border-l-4 border-[#ff9800]";
      case "ADVISOR VISIT":
        return "bg-[#f5f5f5] border-l-4 border-[#9e9e9e]";
      default:
        return "bg-white border-l-4 border-slate-200";
    }
  };

  const formatDueDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return t("reminders.today");
    if (date.toDateString() === tomorrow.toDateString()) return t("reminders.tomorrow");

    const diffDays = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 0 && diffDays < 15) return t("reminders.inDays", { days: diffDays });

    return date.toLocaleDateString(locale === "mr" ? "mr-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const filteredReminders = reminders.filter(r => {
    if (filter === "pending" && r.status.toLowerCase() === "completed") return false;
    if (filter === "completed" && r.status.toLowerCase() !== "completed") return false;
    if (selectedPlotId !== "all" && r.plot_id !== selectedPlotId) return false;
    return true;
  });

  const displayPlotName = selectedPlotId === "all" 
    ? t("reminders.allPlots")
    : plots.find(p => p.id === selectedPlotId)?.location_name || t("reminders.unknownPlot");

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header - Screen F5 Design */}
      <div className="w-full bg-[#1e4632] text-white p-4 flex items-center gap-4 shadow-md">
        <Link href="/farmer/dashboard">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-lg font-bold">{t("reminders.title")} — {displayPlotName}</h1>
      </div>

      {/* Plot Filter Pill Scroller */}
      {plots.length > 1 && (
        <div className="bg-[#1e4632] px-4 pb-4">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              onClick={() => setSelectedPlotId("all")}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${selectedPlotId === "all" ? "bg-white text-[#1e4632]" : "bg-[#2a5d44] text-slate-200 border border-[#3b785a]"}`}
            >
              {t("reminders.allPlots")}
            </button>
            {plots.map(plot => (
              <button
                key={plot.id}
                onClick={() => setSelectedPlotId(plot.id)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-1 ${selectedPlotId === plot.id ? "bg-white text-[#1e4632]" : "bg-[#2a5d44] text-slate-200 border border-[#3b785a]"}`}
              >
                <MapPin className="w-3 h-3" />
                {plot.location_name.split(',')[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Toggle Bar (Moved from bottom) */}
      <div className="p-4 bg-white border-b border-slate-100 flex gap-2 shadow-sm z-10">
        <button 
            onClick={() => setFilter("pending")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-sm font-black text-xs uppercase tracking-widest transition-all ${filter === "pending" ? "bg-[#1e4632] text-white" : "bg-slate-50 text-slate-400"}`}
        >
            <AppWindow className="w-4 h-4" />
            {t("reminders.pendingTasks")}
        </button>
        <button 
            onClick={() => setFilter("completed")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-sm font-black text-xs uppercase tracking-widest transition-all ${filter === "completed" ? "bg-[#1e4632] text-white" : "bg-slate-50 text-slate-400"}`}
        >
            <CheckCircle className="w-4 h-4" />
            {t("reminders.completed")}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-6">
        {filteredReminders.length > 0 ? (
          filteredReminders.map((reminder) => {
            const plot = plots.find(p => p.id === reminder.plot_id);
            return (
            <div
              key={reminder.id}
              className={`${getCardStyle(reminder.type)} p-5 rounded-sm shadow-sm transition-all`}
            >
              <div className="flex justify-between items-start mb-2">
                <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.15em] flex items-center gap-1">
                  {reminder.type}
                  {selectedPlotId === "all" && plot && (
                    <span className="text-slate-400 ml-1 bg-white/50 px-1 rounded-sm">
                      • {plot.location_name.split(',')[0]}
                    </span>
                  )}
                </p>
                {reminder.status.toLowerCase() !== "completed" && (
                  <button
                    onClick={() => handleComplete(reminder.id)}
                    className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded-sm font-bold uppercase tracking-wider hover:bg-slate-50 transition-colors flex items-center gap-1 shrink-0 ml-2"
                  >
                    <CheckCircle className="w-3 h-3" />
                    {t("reminders.markDone")}
                  </button>
                )}
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-base font-black text-slate-800 leading-tight">
                    {formatDueDate(reminder.due_date)} — {locale === "mr" && reminder.title_mr ? reminder.title_mr : reminder.title}
                  </p>
                  {(reminder.description || reminder.description_mr) && (
                    <p className="text-xs text-slate-600 font-bold mt-2">
                      {locale === "mr" && reminder.description_mr ? reminder.description_mr : reminder.description}
                    </p>
                  )}
                </div>
                <span className="text-[10px] font-bold text-slate-400 italic shrink-0 ml-2">
                    {reminder.type === "IRRIGATION" ? t("reminders.appWhatsapp") : ""}
                </span>
              </div>
            </div>
            );
          })
        ) : (
          <div className="text-center py-20 text-slate-400">
            <p className="font-medium italic">{t("reminders.noReminders")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
