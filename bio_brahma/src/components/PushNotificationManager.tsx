"use client";

import { useState, useEffect } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function PushNotificationManager() {
  const [isSupported, setIsSupported] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const { t } = useLanguage();

  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      setIsSupported(true);
      checkSubscription();
      setPermission(Notification.permission);
    } else {
      setLoading(false);
    }
  }, []);

  const checkSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription();
      setSubscription(sub);
    } catch (error) {
      console.error("Error checking subscription:", error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToPush = async () => {
    setLoading(true);
    try {
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult);

      if (permissionResult === "granted") {
        const registration = await navigator.serviceWorker.ready;
        
        // Use the generated VAPID public key
        const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        const convertedVapidKey = urlBase64ToUint8Array(vapidPublicKey!);

        const sub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey,
        });

        // Send to our backend
        const res = await fetch("/api/push/subscribe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(sub),
        });

        if (res.ok) {
          setSubscription(sub);
        } else {
          console.error("Failed to save subscription to server");
        }
      }
    } catch (error) {
      console.error("Error subscribing to push:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isSupported) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm flex items-center justify-between">
      <div className="flex items-center gap-3">
        {subscription ? (
          <div className="bg-[#e6f4ea] p-2 rounded-full text-[#1e4632]">
            <Bell className="w-5 h-5" />
          </div>
        ) : (
          <div className="bg-slate-100 p-2 rounded-full text-slate-400">
            <BellOff className="w-5 h-5" />
          </div>
        )}
        <div>
          <p className="text-sm font-bold text-slate-800">
            {subscription ? t("push.active") : t("push.enable")}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {subscription 
              ? t("push.activeDesc")
              : t("push.enableDesc")}
          </p>
        </div>
      </div>
      
      {!subscription && (
        <button
          onClick={subscribeToPush}
          disabled={loading || permission === "denied"}
          className="bg-[#1e4632] hover:bg-[#153224] text-white px-4 py-2 rounded-sm text-xs font-bold tracking-wide uppercase transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          {permission === "denied" ? t("push.blocked") : t("push.enableBtn")}
        </button>
      )}
    </div>
  );
}

// Helper function
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
