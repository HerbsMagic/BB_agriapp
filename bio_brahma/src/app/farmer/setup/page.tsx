"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Loader2, Globe } from "lucide-react";
import { addPlot } from "@/app/farmer/actions";
import { useLanguage } from "@/components/LanguageProvider";

export default function StandalonePlotSetupPage() {
  const router = useRouter();
  const { locale, setLocale, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  
  const [formData, setFormData] = useState({
    pincode: "",
    plantation_date: "",
    crop_type: "PLANTING",
    size_acres: "",
    village: "",
    taluka: "",
    district: "",
    mill_name: "",
    yield_target: "70-80",
    latitude: "",
    longitude: ""
  });
  const [fetchingPincode, setFetchingPincode] = useState(false);

  const handlePincodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value.replace(/\D/g, "").slice(0, 6);
    setFormData({ ...formData, pincode: code });

    if (code.length === 6) {
      setFetchingPincode(true);
      try {
        const res = await fetch(`/api/pincode?code=${code}`);
        const data = await res.json();
        if (data && data[0] && data[0].Status === "Success") {
          const postOffice = data[0].PostOffice[0];
          setFormData(prev => ({
            ...prev,
            village: postOffice.Name,
            taluka: postOffice.Block,
            district: postOffice.District
          }));
        }
      } catch (err) {
        console.error("Pincode fetch failed", err);
      } finally {
        setFetchingPincode(false);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const captureLocation = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          }));
          setLocating(false);
        },
        (error) => {
          console.error(error);
          alert(t("setup.locationError"));
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      alert(t("setup.geoNotSupported"));
      setLocating(false);
    }
  };

  const handleSetupComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("location_name", `${formData.village}, ${formData.taluka}, ${formData.district} (${formData.pincode})`);
      data.append("size_acres", formData.size_acres);
      data.append("crop_variety", `${formData.crop_type} | ${formData.mill_name}`);
      data.append("plantation_date", formData.plantation_date);
      data.append("yield_target", formData.yield_target);
      data.append("latitude", formData.latitude);
      data.append("longitude", formData.longitude);

      await addPlot(data);
      router.push("/farmer/dashboard");
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">
        <div className="w-full bg-[#1e4632] text-white p-3 flex justify-between items-center shadow-md">
          <h1 className="text-lg font-bold">{t("setup.title")}</h1>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setLocale(locale === "en" ? "mr" : "en")}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              {t("common.language")}
            </button>
            <button onClick={handleLogout} className="p-1"><LogOut className="w-5 h-5" /></button>
          </div>
        </div>
        
        <div className="flex-1 p-3 max-w-md mx-auto w-full space-y-4 overflow-y-auto pb-10">
            <div className="flex border border-slate-200 rounded-sm overflow-hidden bg-slate-50">
                <button className="flex-1 py-2 text-[10px] font-bold bg-[#1e4632] text-white">{t("setup.plotActive")}</button>
                <button className="flex-1 py-2 text-[10px] font-medium bg-slate-100 text-slate-400">{t("setup.addPlot")}</button>
            </div>

            <form onSubmit={handleSetupComplete} className="space-y-4">
                {/* 1. GPS Location */}
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">{t("setup.gpsTitle")}</p>
                    <button 
                        type="button" 
                        onClick={captureLocation}
                        disabled={locating}
                        className="w-full py-3 bg-[#2e6b4c] text-white rounded-sm flex items-center justify-center gap-2 font-bold text-xs uppercase"
                    >
                        {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                        {formData.latitude ? t("setup.locationCaptured") : t("setup.captureGps")}
                    </button>
                    <div className="flex gap-2 mt-3">
                        <input type="text" placeholder={t("setup.lat")} className="w-1/2 border-b border-slate-200 py-1 text-[10px] text-slate-500 bg-transparent outline-none" value={formData.latitude} onChange={e => setFormData({...formData, latitude: e.target.value})} />
                        <input type="text" placeholder={t("setup.long")} className="w-1/2 border-b border-slate-200 py-1 text-[10px] text-slate-500 bg-transparent outline-none" value={formData.longitude} onChange={e => setFormData({...formData, longitude: e.target.value})} />
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-1">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{t("setup.plantingDate")}</label>
                        <input type="date" className="w-full border-b border-slate-200 py-1 text-sm outline-none text-slate-800 bg-white" value={formData.plantation_date} onChange={e => setFormData({...formData, plantation_date: e.target.value})} required />
                    </div>
                    <div className="w-1/3">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{t("setup.plotAcres")}</label>
                        <input type="number" step="0.1" placeholder="3.5" className="w-full border-b border-slate-200 py-1 text-sm outline-none text-slate-800 bg-white" value={formData.size_acres} onChange={e => setFormData({...formData, size_acres: e.target.value})} required />
                    </div>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{t("setup.cropType")}</label>
                    <div className="flex gap-2">
                        {[{ value: "PLANTING", label: t("setup.planting") }, { value: "RATOON", label: t("setup.ratoon") }].map(type => (
                            <button key={type.value} type="button" onClick={() => setFormData({...formData, crop_type: type.value})} className={`flex-1 py-2 border rounded-sm text-xs font-black ${formData.crop_type === type.value ? "bg-[#1e4632] border-[#1e4632] text-white" : "bg-white text-slate-400 border-slate-200"}`}>{type.label}</button>
                        ))}
                    </div>
                </div>

                {/* 4. Pincode & Address Auto-fill */}
                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center justify-between">
                        <span>{t("setup.locationPincode")}</span>
                        {fetchingPincode && <Loader2 className="w-3 h-3 animate-spin text-green-600" />}
                    </label>
                    <input 
                        type="text" 
                        placeholder={t("setup.enterPincode")}
                        className="w-full border-b border-slate-200 py-2 text-sm font-bold text-slate-800 bg-white mb-3 outline-none focus:border-[#1e4632]" 
                        value={formData.pincode} 
                        onChange={handlePincodeChange} 
                        maxLength={6}
                        required 
                    />
                    <div className="flex gap-2">
                        <input type="text" placeholder={t("setup.village")} className="w-1/3 border-b border-slate-200 py-1 text-xs text-slate-800 bg-white outline-none" value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} required />
                        <input type="text" placeholder={t("setup.taluka")} className="w-1/3 border-b border-slate-200 py-1 text-xs text-slate-800 bg-white outline-none" value={formData.taluka} onChange={e => setFormData({...formData, taluka: e.target.value})} required />
                        <input type="text" placeholder={t("setup.district")} className="w-1/3 border-b border-slate-200 py-1 text-xs text-slate-800 bg-white outline-none" value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} required />
                    </div>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{t("setup.sugarMill")}</label>
                    <input type="text" placeholder={t("setup.millName")} className="w-full border-b border-slate-200 py-1 text-sm outline-none text-slate-800 bg-white" value={formData.mill_name} onChange={e => setFormData({...formData, mill_name: e.target.value})} required />
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{t("setup.yieldTarget")}</label>
                    <div className="flex gap-2">
                        {["50-60", "70-80", "100+"].map(tgt => (
                            <button key={tgt} type="button" onClick={() => setFormData({...formData, yield_target: tgt})} className={`flex-1 py-2 border rounded-sm text-xs font-black ${formData.yield_target === tgt ? "bg-[#1e4632] border-[#1e4632] text-white" : "bg-white text-slate-400 border-slate-200"}`}>{tgt}</button>
                        ))}
                    </div>
                </div>

                <div className="pt-2">
                    <button type="submit" disabled={loading} className="w-full bg-[#1e4632] text-white font-black py-4 rounded-sm shadow-lg uppercase tracking-widest text-sm">{loading ? t("setup.saving") : t("setup.completeRegistration")}</button>
                </div>
            </form>
            <p className="text-center text-[10px] text-slate-400 pb-4">{t("setup.privacyNote")}</p>
        </div>
      </div>
  );
}
