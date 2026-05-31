"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhoneEmailWidget } from "@/components/PhoneEmailWidget";

export default function PmRegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [userJsonUrl, setUserJsonUrl] = useState("");
  const [fullName, setFullName] = useState("");
  const router = useRouter();

  const handlePhoneSuccess = (url: string) => {
    setUserJsonUrl(url);
    setPhoneVerified(true);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneVerified) {
      setError("Please verify your phone number first.");
      return;
    }
    
    if (!fullName) {
        setError("Please enter your full name.");
        return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/pm-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          user_json_url: userJsonUrl, 
          full_name: fullName.trim() 
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      // Redirect to the login page after successful registration
      router.push("/login?message=pm_registered");
    } catch (err: any) {
      setError(err.message || "An error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      {/* Header */}
      <div className="w-full bg-slate-900 text-white p-5 text-center shadow-md">
        <h1 className="text-xl font-bold tracking-tight">Bio Brahma — PM Portal</h1>
      </div>

      <div className="w-full max-w-md bg-white flex-1 p-6 shadow-sm space-y-8">
        <div className="space-y-6">
            <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] border-b pb-2 text-center">Project Manager Registration</h2>
            
            <div className="bg-slate-100 border-2 border-slate-300 p-6 flex flex-col items-center justify-center h-24 rounded-sm">
                <h3 className="text-2xl font-black text-slate-700">PORTAL</h3>
                <p className="text-xs text-slate-600 font-medium uppercase tracking-tighter">Management Access</p>
            </div>

            <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Full Name</label>
                <input
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full border-b-2 border-slate-200 p-3 text-lg text-slate-800 focus:border-slate-900 outline-none bg-white"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                />
            </div>

            <div className="border border-slate-200 bg-slate-50 p-4 rounded-sm">
                <p className="text-[10px] font-bold text-slate-600 mb-3 uppercase tracking-wider">Verify by OTP</p>
                {phoneVerified ? (
                    <div className="bg-white p-3 border border-green-200 text-green-600 text-sm font-bold flex items-center gap-2">
                        <span>✓</span> Verified Successfully
                    </div>
                ) : (
                    <PhoneEmailWidget onSuccess={handlePhoneSuccess} />
                )}
            </div>
        </div>

        {error && <div className="p-3 text-xs font-bold text-red-600 bg-red-50 border border-red-200">{error}</div>}

        <button
            onClick={handleSignup}
            disabled={loading}
            className={`w-full bg-slate-900 text-white font-black py-5 rounded-sm flex justify-center items-center gap-3 hover:bg-slate-800 transition-all text-lg shadow-xl uppercase tracking-widest ${loading ? 'opacity-70' : ''}`}
        >
            {loading ? "Registering..." : "Complete Registration →"}
        </button>

        <p className="text-center text-[10px] text-slate-400">
            For authorized Bio Brahma staff only.
        </p>
      </div>
    </div>
  );
}
