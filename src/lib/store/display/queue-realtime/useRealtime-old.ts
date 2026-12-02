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
    setQueue: setQueueIT,
    addQueueItem: addQueueItemIT,
    updateQueueItem: updateQueueItemIT,
    removeQueueItem: removeQueueItemIT,
  } = useInitialQueueStore();
  const {
    setQueue: setQueueFT,
    addQueueItem: addQueueItemFT,
    updateQueueItem: updateQueueItemFT,
    removeQueueItem: removeQueueItemFT,
  } = useFinalQueueStore();
  const {
    setQueue: setQueueVS,
    addQueueItem: addQueueItemVS,
    updateQueueItem: updateQueueItemVS,
    removeQueueItem: removeQueueItemVS,
  } = useVitalSignQueueStore();

  const formattedDatePH = getFormattedDatePH();
  const today = formattedDatePH.slice(0, 10);

  useEffect(() => {
    const channel = supabase
      .channel("queue-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue",
          filter: `date=eq.${today}`,
        },
        (payload) => {
          const eventType = payload.eventType;
          const newData = payload.new as QueueItem;
          if (eventType === "INSERT") {
            if (newData.step === "initial") {
              addQueueItemIT(newData as QueueItem);
            } else if (newData.step === "final") {
              addQueueItemFT(newData as QueueItem);
            } else if (newData.step === "clinic") {
              addQueueItemVS(newData as QueueItem);
            }
          } else if (eventType === "UPDATE") {
            if (newData.step === "initial") {
              updateQueueItemIT(newData as QueueItem);
            } else if (newData.step === "final") {
              updateQueueItemFT(newData as QueueItem);
            } else if (newData.step === "clinic") {
              updateQueueItemVS(newData as QueueItem);
            }
          } else if (eventType === "DELETE") {
            if (newData.step === "initial") {
              removeQueueItemIT(payload.old.id);
            } else if (newData.step === "final") {
              removeQueueItemFT(payload.old.id);
            } else if (newData.step === "clinic") {
              removeQueueItemVS(payload.old.id);
            }
          } else {
            console.warn("Unhandled event:", payload);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [
    supabase,
    setQueueIT,
    setQueueFT,
    setQueueVS,
    addQueueItemIT,
    addQueueItemFT,
    addQueueItemVS,
    updateQueueItemIT,
    updateQueueItemFT,
    updateQueueItemVS,
    removeQueueItemIT,
    removeQueueItemFT,
    removeQueueItemVS,
    today,
  ]);
};
