"use server";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { createClient } from "@/utils/supabase/server";

import { QueueStepsT } from "@/lib/constants/queue-steps";
import { getLatestQueueNumberByPriority } from "./getLatestQueueNum";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";

export default async function submitQueue(
  stepTo: QueueStepsT, //f
  currentServing: QueueItem,
  ptPrefixs?: string,
  clinicId?: number,
  serviceId?: number
) {
  if (!currentServing) {
    throw new Error("Select patient first to serve.");
  }

  const supabase = await createClient();
  let clinicServiceCode = null;
  if ((clinicId && stepTo === "vital-sign") || stepTo === "online") {
    const clinicFetch = supabase
      .from("clinic")
      .select("clinic_code")
      .eq("clinic_id", clinicId)
      .single();
    const serviceFetch = supabase
      .from("clinic_service")
      .select("service_code")
      .eq("clinic_service_id", serviceId)
      .single();
    const [clinic, service] = await Promise.all([clinicFetch, serviceFetch]);
    if (clinic.error || service.error) {
      throw new Error("Clinic or service not found");
    }

    clinicServiceCode = `${clinic.data?.clinic_code}-${service.data?.service_code}`;
  }

  const ptPrefix = ptPrefixs ?? currentServing.queue_code.slice(0, 5); //t1-oa
  try {
    const latestQueue = await getLatestQueueNumberByPriority(
      stepTo === "vital-sign" ? `${ptPrefix}-${clinicServiceCode}` : ptPrefix,
      currentServing.triage,
      stepTo
    );

    let newQueueCode;

    if (stepTo === "final")
      newQueueCode = `${ptPrefix}-${(latestQueue || 0) + 1}`;
    else if (stepTo === "vital-sign") {
      newQueueCode = `${ptPrefix}-${clinicServiceCode}-${
        (latestQueue || 0) + 1
      }`;
    } else if (stepTo === "opd-his") {
      newQueueCode = `${ptPrefix}-${(latestQueue || 0) + 1}`;
    }

    const created_at = getFormattedDatePH();
    const date = created_at.slice(0, 10);
    const queueFetch = await supabase
      .from("queue")
      .insert({
        triage: currentServing.triage,
        queue_code: newQueueCode,
        registration: currentServing.registration,
        date,
        status: "waiting",
        step: stepTo,
      })
      .select()
      .maybeSingle();

    const errorFetch = supabase
      .from("queue")
      .update({ status: "done" })
      .eq("id", currentServing.id)
      .maybeSingle();

    const [queue, errorResult] = await Promise.all([queueFetch, errorFetch]);
    console.log(queue, errorResult);
    if (errorResult.error) {
      console.error("Error finalizing previous 'serving' status:", errorResult);
      throw new Error(
        `Failed to finalize previous queue status: ${errorResult.error.message}`
      );
    }

    if (queue.error) {
      throw new Error(`Failed to create new queue: ${queue.error.message}`);
    }

    return queue.data;
  } catch (error) {
    throw error;
  }
}
