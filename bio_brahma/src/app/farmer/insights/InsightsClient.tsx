"use client";

import { AlertTriangle, ArrowLeft, ChevronDown, ChevronUp, CloudRain, Droplets, Loader2, Thermometer, Wind } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type WeatherData = {
    current: {
        temp: number;
        feels_like: number;
        condition: string;
        description: string;
        humidity: number;
        wind: number;
        city: string;
        icon: string;
    };
    forecast: {
        day: string;
        temp: number;
        condition: string;
        icon: string;
    }[];
    rainInHours: number | null;
};

export default function InsightsClient({ plotName, lat, lon }: { plotName: string, lat?: number | null, lon?: number | null }) {
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [forecastOpen, setForecastOpen] = useState(false);
    const { t, locale } = useLanguage();

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                let query = `lang=${locale}`;
                if (lat && lon) {
                    query += `&lat=${lat}&lon=${lon}`;
                } else {
                    query += `&city=${encodeURIComponent(plotName)}`;
                }
                const res = await fetch(`/api/weather?${query}`);
                const data = await res.json();
                if (res.ok) setWeather(data);
            } catch (err) {
                console.error("Failed to load weather", err);
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, [lat, lon, plotName]);

    const getWeatherIcon = (iconCode: string) => {
        return <img src={`https://openweathermap.org/img/wn/${iconCode}@2x.png`} className="w-16 h-16" alt="weather icon" />;
    };

    return (
        <div className="flex flex-col h-screen bg-[#f8fafc]">
            {/* Header */}
            <div className="w-full bg-[#1e4632] text-white p-4 flex items-center gap-4 shadow-md shrink-0">
                <Link href="/farmer/dashboard"><ArrowLeft className="w-6 h-6" /></Link>
                <h1 className="text-lg font-bold uppercase tracking-tight">{t("insights.title")}</h1>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5 pb-24">

                {/* 1. Main Weather Card */}
                {loading ? (
                    <div className="bg-white p-10 rounded-sm border flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-8 h-8 animate-spin text-[#1e4632]" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("insights.fetchingWeather")}</p>
                    </div>
                ) : weather ? (
                    <div className="bg-white p-6 rounded-sm border shadow-sm flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{t("insights.currentWeather")}</p>
                            <h2 className="text-4xl font-black text-slate-800">{weather.current.temp}°C</h2>
                            <p className="text-sm font-bold text-[#1e4632] uppercase">{t(`weather.${weather.current.condition}` as any) || weather.current.condition} — {weather.current.city}</p>
                        </div>
                        <div className="text-center">
                            {getWeatherIcon(weather.current.icon)}
                            <p className="text-[10px] font-bold text-slate-400 mt-[-8px] capitalize">{weather.current.description}</p>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white p-6 rounded-sm border text-center text-slate-400 italic text-xs">
                        {t("insights.loadingLocation")}
                    </div>
                )}

                {/* 2. Rainfall Alert Section (Live logic) */}
                <div className={`p-5 rounded-sm border flex items-center gap-4 transition-colors ${weather?.rainInHours !== null ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200 opacity-80'}`}>
                    <div className={`${weather?.rainInHours !== null ? 'bg-blue-500' : 'bg-slate-400'} p-3 rounded-full`}>
                        <CloudRain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <p className={`text-[10px] font-black uppercase tracking-widest ${weather?.rainInHours !== null ? 'text-blue-500' : 'text-slate-500'}`}>{t("insights.rainfallAlert")}</p>
                        <p className="text-sm font-black text-slate-800">
                            {weather?.rainInHours !== null
                                ? t("insights.rainExpected", { hours: weather?.rainInHours ?? 0 })
                                : t("insights.noRain")}
                        </p>
                    </div>
                </div>

                {/* 3. Detailed Stats Row */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white p-4 border rounded-sm text-center">
                        <Droplets className="w-5 h-5 mx-auto text-blue-400 mb-1" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{t("insights.humidity")}</p>
                        <p className="text-sm font-black text-slate-800">{weather?.current.humidity || '--'}%</p>
                    </div>
                    <div className="bg-white p-4 border rounded-sm text-center">
                        <Wind className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{t("insights.wind")}</p>
                        <p className="text-sm font-black text-slate-800">{weather?.current.wind || '--'} km/h</p>
                    </div>
                    <div className="bg-white p-4 border rounded-sm text-center">
                        <Thermometer className="w-5 h-5 mx-auto text-orange-400 mb-1" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{t("insights.feels")}</p>
                        <p className="text-sm font-black text-slate-800">{weather?.current.feels_like || '--'}°C</p>
                    </div>
                </div>

                {/* 4. Live Forecast (Collapsible) */}
                <div className="bg-white border rounded-sm overflow-hidden">
                    <button
                        onClick={() => setForecastOpen(!forecastOpen)}
                        className="w-full p-5 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors"
                    >
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{t("insights.forecast")}</p>
                        {forecastOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>

                    {forecastOpen && (
                        <div className="p-5 pt-0 space-y-4 animate-in slide-in-from-top-2 duration-200">
                            {weather?.forecast.map((d, i) => (
                                <div key={i} className="flex justify-between items-center border-t border-slate-50 pt-3">
                                    <span className="text-[10px] font-black text-slate-500 w-12">{d.day.toUpperCase()}</span>
                                    <img src={`https://openweathermap.org/img/wn/${d.icon}.png`} className="w-8 h-8" alt="icon" />
                                    <span className="text-xs font-black text-slate-800">{d.temp}°C</span>
                                    <span className="text-[10px] font-bold text-[#1e4632] uppercase">{t(`weather.${d.condition}` as any) || d.condition}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* 5. Smart Agri Alert */}
                <div className="bg-[#fffde7] border border-[#fff59d] p-5 rounded-sm flex items-start gap-4 shadow-sm">
                    <AlertTriangle className="w-6 h-6 text-[#fbc02d] shrink-0 mt-1" />
                    <div>
                        <p className="text-[10px] font-black text-[#fbc02d] uppercase tracking-widest">{t("insights.smartWarning")}</p>
                        <p className="text-xs font-bold text-slate-700 mt-1 leading-relaxed">
                            {(() => {
                                if (weather) {
                                    if (weather.rainInHours !== null && weather.rainInHours < 12) {
                                        return t("insights.rainDelayFert", { hours: weather.rainInHours });
                                    }
                                    if (weather.current.temp > 38) {
                                        return t("insights.extremeHeat");
                                    }
                                    if (weather.current.wind > 15) {
                                        return t("insights.highWind");
                                    }
                                    if (weather.current.humidity > 75) {
                                        return t("insights.highHumidity");
                                    }
                                    if (weather.current.humidity < 30) {
                                        return t("insights.lowHumidity");
                                    }
                                }
                                return t("insights.stableWeather");
                            })()}
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}
