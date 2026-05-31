"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function AuthVerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    let isMounted = true;

    const handleVerification = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      
      const code = searchParams.get("code");
      const token_hash = searchParams.get("token_hash");
      const type = searchParams.get("type");
      
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");
      
      const next = searchParams.get("next") || "/farmer/dashboard";

      try {
        if (accessToken) {
          // Manual session establishment from hash fragment (Implicit Flow)
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || "",
          });
          if (error) throw error;
        } else if (token_hash && type) {
          const { error } = await supabase.auth.verifyOtp({
            type: type as any,
            token_hash,
          });
          if (error) throw error;
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }
      } catch (err) {
        console.error("Auth verification error:", err);
        if (isMounted) {
          router.push("/login?error=auth_failed");
        }
        return;
      }

      // Check if session exists after any potential exchange
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session && isMounted) {
        // Force a brief delay to ensure cookies are set before redirecting
        setTimeout(() => {
          if (isMounted) router.push(next);
        }, 500);
      }
    };

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || session) && isMounted) {
        const next = new URLSearchParams(window.location.search).get("next") || "/farmer/dashboard";
        setTimeout(() => {
          if (isMounted) router.push(next);
        }, 500);
      }
    });

    handleVerification();

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1e4632] mb-4"></div>
        <p className="text-slate-600 font-medium">Verifying authentication...</p>
      </div>
    </div>
  );
}

export default function AuthVerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1e4632] mb-4"></div>
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    }>
      <AuthVerifyContent />
    </Suspense>
  );
}
