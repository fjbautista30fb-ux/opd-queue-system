"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import QueueDisplay from "../pages/queue/common/queue-display";
import { Skeleton } from "../ui/skeleton";

import { useOpdHisQueueStore } from "@/lib/store/queue/useOpdHisQueueListStore";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { useServingOpdHisQueueStore } from "@/lib/store/serving/useOpdHisServing";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useQueryActiveSession, ActiveUser } from "@/hooks/use-active-user";

import { getQueue } from "@/lib/server/queue/queue-provider";
import { createClient } from "@/utils/supabase/client";

export default function OpdHisDisplay() {
  const supabase = createClient();

  // Stores
  const locationTriage = useTriageStore((s) => s.data);
  const queueItems = useOpdHisQueueStore((s) => s.queue);
  const setInitialQueues = useOpdHisQueueStore((s) => s.setQueue);

  const {
    addQueueItem: addQueueItemOpdHis,
    updateQueueItem: updateQueueItemOpdHis,
    removeQueueItem: removeQueueItemOpdHis,
  } = useOpdHisQueueStore();

  const { user } = useQueryActiveSession();

  // Fetch queue on load
  const { data, isLoading } = useQuery<QueueItem[]>({
    queryKey: ["opd-his-queue"],
    queryFn: () => getQueue("opd-his"),
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (!isLoading)
      setInitialQueues(
        data?.filter((q) => q.triage === locationTriage?.triage_id) ?? []
      );
  }, [data, isLoading, setInitialQueues, locationTriage]);

  // Supabase Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel("queue-opd-his")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue",
          filter: "step=eq.opd-his",
        },
        (payload) => {
          const eventType = payload.eventType;
          const newData = payload.new as QueueItem;
          const oldData = payload.old as QueueItem;

          switch (eventType) {
            case "INSERT":
              addQueueItemOpdHis(newData);
              break;
            case "UPDATE":
              updateQueueItemOpdHis(newData);
              break;
            case "DELETE":
              removeQueueItemOpdHis(oldData.id);
              break;
            default:
              console.warn("Unhandled event:", payload);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [addQueueItemOpdHis, updateQueueItemOpdHis, removeQueueItemOpdHis, supabase]);

  if (isLoading) return <Skeleton className="w-full mx-auto h-full" />;

  return (
    <QueueDisplay
      step="OPD-HIS"
      stepDB="opd-his"
      user={user ?? ({} as ActiveUser)}
      triage={locationTriage?.triage_id || 0}
      queueItems={queueItems}
      useServingStore={useServingOpdHisQueueStore}
      baseRoute="/queue/opd-his"
    />
  );
} 