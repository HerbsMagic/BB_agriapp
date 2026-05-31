"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Globe } from "lucide-react";
import { Locale, t } from "@/lib/i18n";
import { PhoneEmailWidget } from "@/components/PhoneEmailWidget";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/phone-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_json_url }),
      });

      const data = await res.json();

      if (!res.ok) {
        // If user not registered, redirect them to the Signup page
        if (data.needsSignup) {
          router.push("/signup");
          return;
        }
        throw new Error(data.error || "Failed to log in");
      }

      if (data.success) {
        router.push(data.nextPath || "/farmer/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during login.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      {/* Header */}
      <div className="w-full bg-[#1e4632] text-white p-4 py-6 text-center shadow-md flex items-center justify-center gap-3 relative">
        <h1 className="text-xl font-bold tracking-wide">{tr("login.title")}</h1>
        <button 
          onClick={() => setLocale(locale === "en" ? "mr" : "en")}
          className="absolute right-4 flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold transition-colors"
        >
          <Globe className="w-3.5 h-3.5" />
          {tr("common.language")}
        </button>
      </div>

      <div className="w-full max-w-md bg-white flex-1 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-4 text-center">{tr("login.loginWithPhone")}</h2>

        {/* FREE Box */}
        <div className="bg-[#e6f4ea] border-2 border-[#1e4632] p-6 flex flex-col items-center justify-center mb-6 h-32 rounded-sm">
          <h3 className="text-2xl font-black text-[#1e4632]">{tr("login.free")}</h3>
          <p className="text-sm text-[#1e4632] mt-1 font-medium italic">{tr("login.exploreFree")}</p>
        </div>

        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md mb-4 border border-red-200 font-bold">
            {error}
          </div>
        )}

        {/* Phone.email Widget Area */}
        <div className="mb-6 flex justify-center">
          <PhoneEmailWidget onSuccess={handlePhoneSuccess} />
        </div>

        {/* Sign Up Link */}
        <div className="mt-8 text-center border-t pt-6">
          <p className="text-sm text-slate-500">
            {tr("login.firstTime")}{" "}
            <Link href="/signup" className="text-[#1e4632] font-black hover:underline uppercase tracking-wider">
              {tr("login.createAccount")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
