"use client";
import { useQueueRealtime } from "@/lib/store/display/queue-realtime/useRealtime";

export function QueueProvider({ children }: { children: React.ReactNode }) {
  useQueueRealtime();

  return <>{children}</>;
}
