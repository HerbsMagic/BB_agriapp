"use client";

import { LogOut, PlusCircle, CloudRain, CloudSun, Sun, Wind, Droplets, MapPin, Loader2, Globe } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import PushNotificationManager from "@/components/PushNotificationManager";
import { useLanguage } from "@/components/LanguageProvider";

type Plot = {
  id: string;
  location_name: string;
  size_acres: number;
  crop_variety: string;
  health_score: number;
  plantation_date: string | null;
  latitude: number | null;
  longitude: number | null;
};

type Reminder = {
  id: string;
  title: string;
  title_mr?: string;
  description?: string;
  description_mr?: string;
  due_date: string;
};

type DashboardClientProps = {
  plots: Plot[];
  reminders: Reminder[];
  userName?: string;
};

export default function DashboardClient({ plots, reminders, userName }: DashboardClientProps) {
  const router = useRouter();
  const { locale, setLocale, t } = useLanguage();
  const [activePlotId, setActivePlotId] = useState<string | null>(
    plots.length > 0 ? plots[0].id : null
  );
  const [weather, setWeather] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const activePlot = plots.find((p) => p.id === (activePlotId || (plots.length > 0 ? plots[0].id : null)));

  useEffect(() => {
    if (activePlot?.location_name) {
      fetchWeather(activePlot.location_name, activePlot.latitude, activePlot.longitude);
    }
  }, [activePlot]);

  const fetchWeather = async (city: string, lat?: number | null, lon?: number | null) => {
    const cacheKey = `weather_${city}`;
    
    // Attempt to load cached weather immediately
    const cachedWeather = localStorage.getItem(cacheKey);
    if (cachedWeather && !weather) {
      setWeather(JSON.parse(cachedWeather));
    }

    setWeatherLoading(true);
    try {
      let url = `/api/weather?city=${encodeURIComponent(city)}&lang=${locale}`;
      if (lat && lon) {
        url += `&lat=${lat}&lon=${lon}`;
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error("Network offline");
      const data = await res.json();
      if (!data.error) {
        setWeather(data);
        localStorage.setItem(cacheKey, JSON.stringify(data));
      }
    } catch (err) {
      console.error("Weather fetch failed or offline", err);
    } finally {
      setWeatherLoading(false);
    }
  };


  const calculateDaysToHarvest = (plantationDate: string | null) => {
    if (!plantationDate) return "N/A";
    const planted = new Date(plantationDate);
    const harvestDate = new Date(planted);
    harvestDate.setMonth(harvestDate.getMonth() + 12);
    const today = new Date();
    const diffTime = harvestDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? `${diffDays}d` : t("dashboard.ready");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const nextReminder = reminders.length > 0 ? reminders[0] : null;

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] min-h-screen pb-20">
      {/* Header */}
      <div className="w-full bg-[#1e4632] text-white p-4 flex justify-between items-center shadow-md shrink-0">
        <h1 className="text-lg font-bold tracking-tight">{t("dashboard.welcome")}, {userName || t("dashboard.farmer")}</h1>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setLocale(locale === "en" ? "mr" : "en")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold transition-colors"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5" />
            {t("common.language")}
          </button>
          <button 
            onClick={handleLogout}
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors md:hidden"
            title={t("common.logout")}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 max-w-md mx-auto w-full">
        {/* Plot Switcher */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex border border-slate-200 rounded-sm overflow-x-auto bg-slate-50">
            {plots.length > 0 ? (
              plots.map((plot, index) => (
                <button
                  key={plot.id}
                  onClick={() => setActivePlotId(plot.id)}
                  className={`flex-none px-6 py-4 text-sm font-bold whitespace-nowrap transition-all ${activePlotId === plot.id
                    ? "bg-[#1e4632] text-white"
                    : "text-slate-400 hover:bg-slate-200"
                    }`}
                >
                  {`${t("dashboard.plotSwitcher.active")} ${index + 1}`}
                </button>
              ))
            ) : (
              <div className="flex-1 py-4 px-4 text-sm font-medium text-slate-400 italic">
                {t("dashboard.noPlots")}
              </div>
            )}
            {plots.length < 2 && (
              <Link
                href="/farmer/setup"
                className="flex-none px-6 py-4 text-sm font-bold bg-slate-100 text-slate-400 border-l border-slate-200"
              >
                {t("dashboard.plotSwitcher.addPlot")}
              </Link>
            )}
          </div>
        </div>

        {/* Plantation Banner */}
        {activePlot ? (
          <div className="bg-[#e6f4ea] border-l-4 border-[#1e4632] p-4 rounded-sm shadow-sm">
            <p className="text-[10px] font-bold uppercase text-slate-500 tracking-widest mb-1">{t("dashboard.plantationInfo")} — {activePlot.location_name || 'Plot 1'}</p>
            <p className="text-sm font-black text-[#1e4632]">
              {activePlot.plantation_date
                ? new Date(activePlot.plantation_date).toLocaleDateString(locale === "mr" ? "mr-IN" : "en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
                : t("dashboard.notSet")}
              {" · "}
              {activePlot.crop_variety ? t(`setup.${activePlot.crop_variety.toLowerCase()}` as any) : "Sugarcane"}
            </p>
          </div>
        ) : (
          <Link href="/farmer/setup" className="block bg-[#e6f4ea] border-2 border-dashed border-[#1e4632] p-8 text-center rounded-sm">
            <PlusCircle className="w-8 h-8 text-[#1e4632] mx-auto mb-2" />
            <p className="text-[#1e4632] font-bold">{t("dashboard.addFirstPlot")}</p>
          </Link>
        )}

        {/* 3-number summary */}
        {activePlot && (
          <div className="flex gap-3">
            <div className="flex-1 bg-[#e6f4ea] p-4 rounded-sm flex flex-col items-center justify-center text-center shadow-sm border border-[#c2e7d0]">
              <span className="text-3xl font-black text-[#1e4632]">
                {activePlot.health_score || '8'}/100
              </span>
              <span className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-tighter">
                {t("dashboard.cropHealth")}
              </span>
            </div>
            <div className="flex-1 bg-[#fbe9e7] p-4 rounded-sm flex flex-col items-center justify-center text-center shadow-sm border border-[#ffccbc]">
              <span className="text-3xl font-black text-[#d84315]">
                {calculateDaysToHarvest(activePlot.plantation_date)}
              </span>
              <span className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-tighter">
                {t("dashboard.toHarvest")}
              </span>
            </div>
            <div className="flex-1 bg-[#e1f5fe] p-4 rounded-sm flex flex-col items-center justify-center text-center shadow-sm border border-[#b3e5fc]">
              <span className="text-3xl font-black text-[#0277bd]">
                {activePlot.size_acres}ac
              </span>
              <span className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-tighter">
                {t("dashboard.plotSize")}
              </span>
            </div>
          </div>
        )}

        {/* Target Badge */}
        <div className="bg-[#fff3e0] border-y border-[#ffe0b2] p-3 flex justify-center items-center gap-3 text-[10px] font-black text-[#e65100] uppercase tracking-wider">
          <span>{t("dashboard.paid")}</span>
          <span className="w-1.5 h-1.5 bg-[#e65100] rounded-full"></span>
          <span>{t("dashboard.target")}</span>
          <span className="w-1.5 h-1.5 bg-[#e65100] rounded-full"></span>
          <span>{t("dashboard.rsHeld")}</span>
        </div>

        {/* Weather Widget */}
        <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#1e4632]" />
                {activePlot?.location_name || t("dashboard.location")} {t("dashboard.weather")}
              </p>
              {weatherLoading ? (
                <div className="flex items-center gap-2 mt-2">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-300" />
                  <span className="text-sm font-bold text-slate-300">{t("dashboard.syncing")}</span>
                </div>
              ) : weather ? (
                <div className="mt-1">
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-black text-slate-800">{weather.current.temp}°C</span>
                    <span className="text-sm font-bold text-slate-400 pb-1">{t(`weather.${weather.current.condition}` as any) || weather.current.condition}</span>
                  </div>
                  <div className="flex gap-4 mt-3">
                    <div className="flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-blue-500" />
                      <span className="text-[10px] font-black text-slate-500">{weather.current.humidity}%</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wind className="w-3 h-3 text-slate-400" />
                      <span className="text-[10px] font-black text-slate-500">{weather.current.wind}m/s</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs font-bold text-slate-300 mt-2 italic">{t("dashboard.connectWeather")}</p>
              )}
            </div>
            {weather && (
              <div className="bg-[#e6f4ea] p-3 rounded-full">
                {weather.current.condition.toLowerCase().includes('rain') ? (
                  <CloudRain className="w-8 h-8 text-[#1e4632]" />
                ) : weather.current.condition.toLowerCase().includes('cloud') ? (
                  <CloudSun className="w-8 h-8 text-[#1e4632]" />
                ) : (
                  <Sun className="w-8 h-8 text-[#1e4632]" />
                )}
              </div>
            )}
          </div>
          {weather && weather.rainInHours != null && (
            <div className="mt-3 py-2 px-3 bg-blue-50 border border-blue-100 rounded-sm text-[10px] font-black text-blue-700 uppercase tracking-wider animate-pulse">
               ⚠️ {t("dashboard.rainDelay", { hours: weather.rainInHours })}
            </div>
          )}
        </div>

        {/* Notifications Widget */}
        <PushNotificationManager />

        {/* Next Reminder */}
        <div className="bg-[#e0f7fa] border border-[#b2ebf2] p-5 rounded-sm shadow-sm">
          <p className="text-[10px] font-bold uppercase text-slate-500 tracking-widest mb-3">{t("dashboard.nextReminder")}</p>
          {nextReminder ? (
            <div>
              <p className="text-base font-black text-slate-800">
                {locale === "mr" && nextReminder.title_mr ? nextReminder.title_mr : nextReminder.title} —{" "}
                <span className="text-[#006064]">
                  {new Date(nextReminder.due_date).toLocaleDateString(locale === "mr" ? "mr-IN" : "en-IN", {
                    weekday: "long",
                  })}, 7 AM
                </span>
              </p>
              {(nextReminder.description || nextReminder.description_mr) && (
                <p className="text-xs text-slate-600 font-bold mt-2 pt-2 border-t border-[#b2ebf2]/50">
                  {locale === "mr" && nextReminder.description_mr ? nextReminder.description_mr : nextReminder.description}
                </p>
              )}
            </div>
          ) : (
            <p className="text-base font-black text-slate-400 italic">{t("dashboard.noPending")}</p>
          )}
        </div>

        {/* View All Reminders Button */}
        <Link
          href="/farmer/reminders"
          className="block w-full bg-[#1e4632] text-white text-center font-bold py-5 rounded-sm shadow-lg hover:bg-[#153224] transition-all uppercase tracking-wide text-sm"
        >
          {t("dashboard.viewAllReminders")}
        </Link>
      </div>
    </div>
  );
}
