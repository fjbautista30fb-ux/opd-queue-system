"use server";

import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { createClient } from "@/utils/supabase/server";
import { HisDataFormData } from "@/schema/his-data-schema";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { updateQueueStatusById } from "./queueStatus";
import saveHisData from "../his-data";

export type HisRegistrationForm = HisDataFormData & {
  reg_id: number;
};

export default async function submitHisRegistration(
  data: HisRegistrationForm,
  serving: QueueItem | null
) {
  if (!serving) {
    throw new Error("Select patient first to serve.");
  }

  const supabase = await createClient();

  try {
    // Execute both operations in parallel
    const [hisDataResult, refData] = await Promise.all([
      // Save HIS data
      saveHisData(data),
      
      // Get reference ID
      supabase
        .from("registration")
        .select("reference_id")
        .eq("id", data.reg_id)
        .limit(1)
        .maybeSingle()
    ]);

    if(hisDataResult.error){
      throw new Error("Failed to save HIS data");
    }

    if (!refData?.data) {
      throw new Error("No reference_id found for registration");
    }

    // Create vital signs queue with the exact same code
    const created_at = getFormattedDatePH();
    const date = created_at.slice(0, 10);
    
    const [newQueue, updateResult] = await Promise.all([
      // Create new vital signs queue with same code
      supabase
        .from("queue")
        .insert({
          triage: serving.triage,
          queue_code: serving.queue_code, // Use exact same code
          registration: serving.registration,
          date,
          status: "waiting",
          step: "vital-sign",
        })
        .select()
        .maybeSingle(),
      
      // Update current serving queue to done
      supabase
        .from("queue")
        .update({ status: "done" })
        .eq("id", serving.id)
        .maybeSingle()
    ]);

    if (updateResult.error) {
      console.error("Error finalizing previous 'serving' status:", updateResult);
      throw new Error("Failed to finalize previous queue status");
    }

    if (newQueue.error) {
      throw new Error(`Failed to create new queue: ${newQueue.error.message}`);
    }

    return { newQueue: newQueue.data, ref_id: refData.data.reference_id };
  } catch (err) {
    console.error("Error in HIS registration:", err);
    
    // Rollback: update serving status back to serving
    try {
      await updateQueueStatusById(Number(serving.id), "serving");
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError);
    }
    
    throw new Error("Unable to process HIS registration");
  }
} 