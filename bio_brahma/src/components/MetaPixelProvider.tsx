"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

/**
 * Isolated Meta Pixel (Facebook Pixel) provider component.
 *
 * Design decisions for production safety:
 * - All pixel code is wrapped in try/catch so failures never propagate.
 * - A ref guard prevents duplicate initialization across React strict-mode
 *   double-renders or hot-module reloads.
 * - PageView events fire on route changes via Next.js pathname tracking,
 *   with deduplication to avoid double-fires on initial load.
 * - The component renders no DOM; it returns null.
 * - Zero interaction with any existing business logic, auth, API, or analytics code.
 */
export function MetaPixelProvider() {
  const initialized = useRef(false);
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  // ── Initialize Meta Pixel (once) ──────────────────────────────────
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    try {
      // Bail out if window/document aren't available (SSR safety)
      if (typeof window === "undefined" || typeof document === "undefined") {
        return;
      }

      // Prevent duplicate initialization if fbq already exists
      if (typeof (window as any).fbq === "function") {
        return;
      }

      /* ---- Standard Meta Pixel base code (minified, official) ---- */
      const f: any = window;
      const b: any = document;

      const n: any = function (...args: any[]) {
        if (n.callMethod) {
          n.callMethod.apply(n, args);
        } else {
          n.queue.push(args);
        }
      };

      if (!f.fbq) {
        f.fbq = n;
      }

      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];

      f._fbq = f._fbq || n;

      // Inject the fbevents.js script
      const script = b.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";

      // Fail silently if script loading fails
      script.onerror = () => {
        // Meta Pixel script failed to load — ignore silently
      };

      const firstScript = b.getElementsByTagName("script")[0];
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      }

      // Initialize with Pixel ID
      f.fbq("init", META_PIXEL_ID);

      // Fire initial PageView
      f.fbq("track", "PageView");
      lastTrackedPath.current = pathname;
    } catch {
      // Meta Pixel initialization failed — application continues normally
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Track route changes ───────────────────────────────────────────
  useEffect(() => {
    // Skip if not initialized or if this is the same path we already tracked
    if (!initialized.current) return;
    if (!pathname) return;
    if (pathname === lastTrackedPath.current) return;

    try {
      const fbq = (window as any).fbq;
      if (typeof fbq === "function") {
        fbq("track", "PageView");
        lastTrackedPath.current = pathname;
      }
    } catch {
      // Route-change tracking failed — ignore silently
    }
  }, [pathname]);

  // ── Also add noscript fallback pixel via DOM (for completeness) ──
  useEffect(() => {
    try {
      if (typeof document === "undefined") return;

      // Only add once
      if (document.getElementById("meta-pixel-noscript")) return;

      const noscript = document.createElement("noscript");
      noscript.id = "meta-pixel-noscript";
      const img = document.createElement("img");
      img.height = 1;
      img.width = 1;
      img.style.display = "none";
      img.src = `https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`;
      img.alt = "";
      noscript.appendChild(img);
      document.body.appendChild(noscript);
    } catch {
      // Noscript pixel injection failed — ignore silently
    }
  }, []);

  return null;
}
