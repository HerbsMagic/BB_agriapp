"use client";

import { useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";

/**
 * Generate or retrieve a session ID from sessionStorage.
 * Each browser tab/session gets a unique ID.
 */
function getSessionId(): string {
  if (typeof window === "undefined") return "";
  
  let sessionId = sessionStorage.getItem("bb_session_id");
  if (!sessionId) {
    sessionId = `ses_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem("bb_session_id", sessionId);
  }
  return sessionId;
}

/**
 * Fire-and-forget analytics event.
 * Uses navigator.sendBeacon for unload events, fetch for others.
 */
function trackEvent(
  eventType: string,
  page?: string,
  metadata?: Record<string, unknown>,
  useBeacon = false
) {
  const payload = JSON.stringify({
    event_type: eventType,
    page: page || null,
    metadata: metadata || {},
    session_id: getSessionId(),
  });

  if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon("/api/analytics/track", new Blob([payload], { type: "application/json" }));
  } else {
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    }).catch(() => {
      // Silently ignore analytics failures
    });
  }
}

/**
 * Analytics hook — auto-tracks page visits and session lifecycle.
 * Wire this into the root layout via <AnalyticsProvider />.
 */
export function useAnalytics() {
  const pathname = usePathname();
  const sessionStarted = useRef(false);

  // Track session start (once per browser session)
  useEffect(() => {
    if (sessionStarted.current) return;
    sessionStarted.current = true;

    trackEvent("session_start", pathname);

    // Track session end on tab close / navigation away
    const handleUnload = () => {
      trackEvent("session_end", pathname, {}, true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        trackEvent("session_end", pathname, {}, true);
      }
    };

    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Track page visits on route change
  useEffect(() => {
    if (pathname) {
      trackEvent("page_visit", pathname);
    }
  }, [pathname]);
}
