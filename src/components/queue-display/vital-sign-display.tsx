"use client";
import { ActiveUser, useQueryActiveSession } from "@/hooks/use-active-user";
import QueueDisplay from "../pages/queue/common/queue-display";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useVitalSignQueueStore } from "@/lib/store/queue/useVitalSignQueueListStore";
import { useVitalSignServing } from "@/lib/store/serving/useVitalSignServing";
import { createClient } from "@/utils/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { getQueue } from "@/lib/server/queue/queue-provider";
import { useEffect } from "react";
import { Skeleton } from "../ui/skeleton";

export default function VitalSignDisplay() {
  const supabase = createClient();
  const { serving: currentVsServing } = useVitalSignServing();

  // Stores
  const locationTriage = useTriageStore((s) => s.data);
  const queueItems = useVitalSignQueueStore((s) => s.queue);
  const setInitialQueues = useVitalSignQueueStore((s) => s.setQueue);
  const {
    addQueueItem: addQueueItemIT,
    updateQueueItem: updateQueueItemIT,
    removeQueueItem: removeQueueItemIT,
  } = useVitalSignQueueStore();

  const { user } = useQueryActiveSession();

  // Fetch queue on load
  const { data, isLoading } = useQuery<QueueItem[]>({
    queryKey: ["vital-sign-queue"],
    queryFn: () => getQueue("vital-sign"),
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (!isLoading) setInitialQueues(data ?? []);
  }, [data, isLoading, setInitialQueues]);

  // Supabase Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel("queue-vital-sign")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue",
          filter: "step=eq.vital-sign",
        },
        (payload) => {
          const eventType = payload.eventType;
          const newData = payload.new as QueueItem;
          const oldData = payload.old as QueueItem;

          switch (eventType) {
            case "INSERT":
              addQueueItemIT(newData);
              break;
            case "UPDATE":
              updateQueueItemIT(newData);
              break;
            case "DELETE":
              removeQueueItemIT(oldData.id);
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
  }, [addQueueItemIT, updateQueueItemIT, removeQueueItemIT, supabase]);

  if (isLoading) return <Skeleton className="w-full mx-auto h-full" />;

  return (
    <>
      <QueueDisplay
        step="Vital Signs"
        stepDB="vital-sign"
        user={user ?? ({} as ActiveUser)}
        triage={locationTriage?.triage_id || 0}
        queueItems={queueItems}
        useServingStore={useVitalSignServing}
        baseRoute="/queue/vital-signs"
        currentServing={currentVsServing ?? null}
      />
    </>
  );
}
