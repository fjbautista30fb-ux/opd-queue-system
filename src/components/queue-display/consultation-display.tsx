"use client";
import { ActiveUser, useQueryActiveSession } from "@/hooks/use-active-user";
import QueueDisplay from "../pages/queue/common/queue-display";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { createClient } from "@/utils/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { getQueue } from "@/lib/server/queue/queue-provider";
import { useEffect } from "react";
import { Skeleton } from "../ui/skeleton";
import { useConsultationServing } from "@/lib/store/serving/useConsultationServing";
import { useConsultationQueueStore } from "@/lib/store/queue/useConsultationQueueListStore";


export default function ConsultationDisplay() {
  const supabase = createClient();
  const { serving: currentCCServing } = useConsultationServing();

  // Stores
  const locationTriage = useTriageStore((s) => s.data);
  const queueItems = useConsultationQueueStore((s) => s.queue);
  const setInitialQueues = useConsultationQueueStore((s) => s.setQueue);
  const {
    addQueueItem: addQueueItemIT,
    updateQueueItem: updateQueueItemIT,
    removeQueueItem: removeQueueItemIT,
  } = useConsultationQueueStore();

  const { user } = useQueryActiveSession();

  // Fetch queue on load
  const { data, isLoading } = useQuery<QueueItem[]>({
    queryKey: ["consultation-queue"],
    queryFn: () => getQueue("clinic"),
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (!isLoading) setInitialQueues(data ?? []);
  }, [data, isLoading, setInitialQueues]);

  // Supabase Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel("queue-consultation")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue",
          filter: "step=eq.clinic",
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
        step="Consultation"
        stepDB="clinic"
        user={user ?? ({} as ActiveUser)}
        triage={locationTriage?.triage_id || 0}
        queueItems={queueItems}
        useServingStore={useConsultationServing}
        baseRoute="/queue/consultation"
        currentServing={currentCCServing ?? null}
      />
    </>
  );
}
