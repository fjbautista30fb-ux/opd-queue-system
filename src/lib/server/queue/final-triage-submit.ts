"use server";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { createClient } from "@/utils/supabase/server";
import { FinalTriageFormData } from "@/schema/final-triage-schema";

import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";

import submitQueue from "./queue-submit";
import { updateQueueStatusById } from "./queueStatus";

export type FTForm = FinalTriageFormData & {
  reg_id: number;
  start_time: string;
};

export default async function submitFTForm(
  data: FTForm,
  serving: QueueItem | null
) {
  if (!serving) {
    throw new Error("Select patient first to serve.");
  }
  const time = getFormattedDatePH().split(" ")[1];
  const supabase = await createClient();

  const dataToPass = {
    ...data,
    end_time: time,
  };

  const saveData = await supabase
    .from("final_triage_data")
    .insert(dataToPass)
    .single();
  if (saveData.error) throw saveData.error;
  try {
    const newQueue = await submitQueue(
      "opd-his",
      serving,
      `T${serving.triage}-${serving.queue_code.split('-')[1]}-VS`,
      dataToPass?.recommended_clinic,
      dataToPass?.recommended_service
    );

    const { data: ref_id } = await supabase
      .from("registration")
      .select("reference_id")
      .eq("id", data.reg_id)
      .limit(1)
      .maybeSingle();
    // if (!newQueue) throw new Error("Failed to create new queue");
    if (!ref_id) throw new Error("No reference_id found for registration");

    return { newQueue, ref_id: ref_id?.reference_id };
  } catch (err) {
    console.error(err);
    const rollData = supabase
      .from("final_triage_data")
      .delete()
      .eq("reg_id", serving?.registration);
    const rollServing = updateQueueStatusById(Number(serving.id), "serving");

    await Promise.all([rollData, rollServing]);
    throw new Error("Unable to generate queue");
  }
}
