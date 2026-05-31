"use client";

import { useAnalytics } from "@/hooks/useAnalytics";

/**
 * Client component wrapper that runs the analytics hook.
 * Added to root layout to track all page visits and sessions.
 */
export function AnalyticsProvider() {
  useAnalytics();
  return null;
}
