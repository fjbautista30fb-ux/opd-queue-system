"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import QueueDisplay from "../pages/queue/common/queue-display";
import { Skeleton } from "../ui/skeleton";

import { useFinalQueueStore } from "@/lib/store/queue/useFinalQueueListStore";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { useServingFinalQueueStore } from "@/lib/store/serving/useFinalServing";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useQueryActiveSession, ActiveUser } from "@/hooks/use-active-user";

import { getQueue } from "@/lib/server/queue/queue-provider";
import { createClient } from "@/utils/supabase/client";

export default function FinalTriageDisplay() {
  const supabase = createClient();

  // Stores
  const locationTriage = useTriageStore((s) => s.data);
  const queueItems = useFinalQueueStore((s) => s.queue);
  const setInitialQueues = useFinalQueueStore((s) => s.setQueue);

  const {
    addQueueItem: addQueueItemFT,
    updateQueueItem: updateQueueItemFT,
    removeQueueItem: removeQueueItemFT,
  } = useFinalQueueStore();

  const { user } = useQueryActiveSession();

  // Fetch queue on load
  const { data, isLoading } = useQuery<QueueItem[]>({
    queryKey: ["final-queue"],
    queryFn: () => getQueue("final"),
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
      .channel("queue-final")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue",
          filter: "step=eq.final",
        },
        (payload) => {
          const eventType = payload.eventType;
          const newData = payload.new as QueueItem;
          const oldData = payload.old as QueueItem;

          switch (eventType) {
            case "INSERT":
              addQueueItemFT(newData);
              break;
            case "UPDATE":
              updateQueueItemFT(newData);
              break;
            case "DELETE":
              removeQueueItemFT(oldData.id);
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
  }, [addQueueItemFT, updateQueueItemFT, removeQueueItemFT, supabase]);

  if (isLoading) return <Skeleton className="w-full mx-auto h-full" />;

  return (
    <QueueDisplay
      step="Final Triage"
      stepDB="final"
      user={user ?? ({} as ActiveUser)}
      triage={locationTriage?.triage_id || 0}
      queueItems={queueItems}
      useServingStore={useServingFinalQueueStore}
      baseRoute="/queue/final-triage"
    />
  );
}
