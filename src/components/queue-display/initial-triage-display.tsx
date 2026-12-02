"use client";
import QueueDisplay from "../pages/queue/common/queue-display";
import {
  QueueItem,
  useInitialQueueStore,
} from "@/lib/store/queue/useInitialQueueListStore";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useServingQueueStore } from "@/lib/store/serving/useInitialServing";
import { ActiveUser, useQueryActiveSession } from "@/hooks/use-active-user";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueue } from "@/lib/server/queue/queue-provider";
import { Skeleton } from "../ui/skeleton";
import { createClient } from "@/utils/supabase/client";

export default function InitialTriageDisplay() {
  const supabase = createClient();

  // Stores
  const locationTriage = useTriageStore((s) => s.data);
  const queueItems = useInitialQueueStore((s) => s.queue);
  const setInitialQueues = useInitialQueueStore((s) => s.setQueue);
  const {
    addQueueItem: addQueueItemIT,
    updateQueueItem: updateQueueItemIT,
    removeQueueItem: removeQueueItemIT,
  } = useInitialQueueStore();

  const { user } = useQueryActiveSession();

  // Fetch queue on load
  const { data, isLoading, isFetching } = useQuery<QueueItem[]>({
    queryKey: ["initial-queue"],
    queryFn: () => getQueue("initial"),
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (!isLoading && !isFetching)
      setInitialQueues(
        data?.filter((q) => q.triage === locationTriage?.triage_id) ?? []
      );
  }, [data, isLoading, isFetching, setInitialQueues, locationTriage]);

  // Supabase Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel("queue-initial")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue",
          filter: "step=eq.initial",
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

  if (isLoading || isFetching)
    return <Skeleton className="w-full mx-auto h-full" />;

  return (
    <>
      <QueueDisplay
        step="Initial Triage"
        stepDB="initial"
        user={user ?? ({} as ActiveUser)}
        triage={locationTriage?.triage_id || 0}
        queueItems={queueItems.filter(
          (q) => !q.queue_code.toLowerCase().includes("oa")
        )}
        useServingStore={useServingQueueStore}
        baseRoute="/queue/initial-triage"
      />
    </>
  );
}
