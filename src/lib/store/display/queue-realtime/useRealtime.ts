// lib/hooks/useQueueRealtime.ts
import { useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import {
  QueueItem,
  useInitialQueueStore,
} from "../../queue/useInitialQueueListStore";
import { useFinalQueueStore } from "../../queue/useFinalQueueListStore";
import { useVitalSignQueueStore } from "../../queue/useVitalSignQueueListStore";

export const useQueueRealtime = () => {
  const supabase = createClient();

  const {
    addQueueItem: addQueueItemIT,
    updateQueueItem: updateQueueItemIT,
    removeQueueItem: removeQueueItemIT,
  } = useInitialQueueStore();

  const {
    addQueueItem: addQueueItemFT,
    updateQueueItem: updateQueueItemFT,
    removeQueueItem: removeQueueItemFT,
  } = useFinalQueueStore();

  const {
    addQueueItem: addQueueItemVS,
    updateQueueItem: updateQueueItemVS,
    removeQueueItem: removeQueueItemVS,
  } = useVitalSignQueueStore();

  const formattedDatePH = getFormattedDatePH();
  const today = formattedDatePH.slice(0, 10);

  useEffect(() => {
    const steps = [
      {
        step: "initial",
        add: addQueueItemIT,
        update: updateQueueItemIT,
        remove: removeQueueItemIT,
      },
      {
        step: "final",
        add: addQueueItemFT,
        update: updateQueueItemFT,
        remove: removeQueueItemFT,
      },
      {
        step: "vital sign",
        add: addQueueItemVS,
        update: updateQueueItemVS,
        remove: removeQueueItemVS,
      },
    ];

    // Create one subscription per step
    const channels = steps.map(({ step, add, update, remove }) => {
      const channel = supabase
        .channel(`queue-${step}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "queue",
            filter: `step=eq.${step}`, // multiple filters combined with AND
          },
          (payload) => {
            const eventType = payload.eventType;
            const newData = payload.new as QueueItem;
            const oldData = payload.old as QueueItem;

            if (eventType === "INSERT") {
              add(newData);
            } else if (eventType === "UPDATE") {
              update(newData);
            } else if (eventType === "DELETE") {
              remove(oldData.id);
            } else {
              console.warn("Unhandled event:", payload);
            }
          }
        )
        .subscribe();

      return channel;
    });

    // Cleanup on unmount
    return () => {
      channels.forEach((channel) => supabase.removeChannel(channel));
    };
  }, [
    supabase,
    addQueueItemIT,
    updateQueueItemIT,
    removeQueueItemIT,
    addQueueItemFT,
    updateQueueItemFT,
    removeQueueItemFT,
    addQueueItemVS,
    updateQueueItemVS,
    removeQueueItemVS,
    today,
  ]);
};
