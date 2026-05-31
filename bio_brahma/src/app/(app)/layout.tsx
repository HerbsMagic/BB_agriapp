"use client";

import { AppShell } from "@/components/layout/shell";
import { usePushNotifications } from "@/hooks/usePushNotifications";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  usePushNotifications();
  return <AppShell>{children}</AppShell>;
}
