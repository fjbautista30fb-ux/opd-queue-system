"use server";

import { createClient } from "@/utils/supabase/server";
import submitQueue from "./queue-submit";
import { ActiveUser } from "@/hooks/use-active-user";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";

export const approveOnlineValidation = async (data: {
  clinic_id: number;
  service_id: number;
  currentServing: QueueItem;
  user: ActiveUser;
}) => {
  const supabase = await createClient();
  const newQueueFetch = submitQueue(
    "vital-sign",
    data.currentServing,
    undefined,
    data.clinic_id,
    data.service_id
  );
  const refFetch = supabase
    .from("registration")
    .select("reference_id")
    .eq("id", data.currentServing.registration)
    .limit(1)
    .maybeSingle();

  const dataFetch = supabase
    .from("online_data")
    .insert({
      clinic: data.clinic_id,
      service: data.service_id,
      reg_id: data.currentServing.registration,
    })
    .select();
  const [newQueue, ref, dataOnline] = await Promise.all([
    newQueueFetch,
    refFetch,
    dataFetch,
  ]);
  if (newQueue.error || ref.error || dataOnline.error) {
    console.log(newQueue.error);
    throw new Error("Failed to submit online validation");
  }

  return { newQueue, ref_id: ref.data?.reference_id };
};
