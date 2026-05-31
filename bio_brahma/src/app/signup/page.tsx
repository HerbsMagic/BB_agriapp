"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Globe } from "lucide-react";
import { Locale, t } from "@/lib/i18n";
import { PhoneEmailWidget } from "@/components/PhoneEmailWidget";

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [locale, setLocaleState] = useState<Locale>("en");
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("bio_brahma_lang") as Locale | null;
    if (saved === "en" || saved === "mr") {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("bio_brahma_lang", newLocale);
  };

  const tr = (key: Parameters<typeof t>[0], params?: Record<string, string | number>) =>
    t(key, locale, params);

  const handlePhoneSuccess = async (user_json_url: string) => {
    if (!fullName) {
      setError(tr("signup.enterPhone") || "Please enter your full name first.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/phone-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          user_json_url: user_json_url, 
          full_name: fullName 
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");

      // Redirect to the separate Plot Setup page
      router.push("/farmer/setup");
    } catch (err: any) {
      setError(err.message || "An error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      {/* Header - Screen F1 Design */}
      <div className="w-full bg-[#1e4632] text-white p-5 text-center shadow-md flex items-center justify-center relative">
        <h1 className="text-xl font-bold tracking-tight">{tr("signup.title")}</h1>
        <button 
          onClick={() => setLocale(locale === "en" ? "mr" : "en")}
          className="absolute right-4 flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold transition-colors"
        >
          <Globe className="w-3.5 h-3.5" />
          {tr("common.language")}
        </button>
      </div>

      <div className="w-full max-w-md bg-white flex-1 p-6 shadow-sm space-y-8">
        <div className="space-y-6">
            <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] border-b pb-2 text-center">{tr("signup.step1")}</h2>
            
            <div className="bg-[#e6f4ea] border-2 border-[#1e4632] p-6 flex flex-col items-center justify-center h-24 rounded-sm">
                <h3 className="text-2xl font-black text-[#1e4632]">{tr("signup.free")}</h3>
                <p className="text-xs text-[#1e4632] font-medium uppercase tracking-tighter">{tr("signup.exploreFree")}</p>
            </div>

            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">{tr("signup.fullName")}</label>
                <input
                    type="text"
                    placeholder={tr("signup.namePlaceholder")}
                    className="w-full border-b-2 border-slate-200 p-3 text-lg text-slate-800 focus:border-[#1e4632] outline-none bg-white"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                />
            </div>
        </div>

        <div className="flex items-start gap-3 mt-4">
            <input 
                type="checkbox" 
                id="privacyPolicy" 
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 w-4 h-4 text-[#1e4632] rounded border-slate-300 focus:ring-[#1e4632]"
            />
            <label htmlFor="privacyPolicy" className="text-sm text-slate-600">
                {tr("signup.privacyAgree")}{" "}
                <Link href="/privacy-policy" className="text-[#1e4632] font-bold underline underline-offset-2">
                    {tr("signup.privacyPolicy")}
                </Link>
                {" "}{tr("signup.privacyConsent")}
            </label>
        </div>

        {error && <div className="p-3 text-xs font-bold text-red-600 bg-red-50 border border-red-200">{error}</div>}

        {agreed ? (
            <div className="flex justify-center">
                <PhoneEmailWidget onSuccess={handlePhoneSuccess} />
            </div>
        ) : (
            <div className="w-full bg-slate-300 text-white font-black py-5 rounded-sm flex justify-center items-center gap-3 text-lg uppercase tracking-widest cursor-not-allowed">
                {tr("signup.continue")}
            </div>
        )}

        <p className="text-center text-[10px] text-slate-400">
            {tr("signup.freeNote")}
        </p>
      </div>
    </div>
  );
}
