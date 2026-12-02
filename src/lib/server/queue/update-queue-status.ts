"use server";
import { ActiveUser } from "@/hooks/use-active-user";
import { QueueStepsT } from "@/lib/constants/queue-steps";
import { createClient } from "@/utils/supabase/server";

export default async function updateQueueStatus(
  step: QueueStepsT,
  status: "waiting" | "serving" | "skipped" | "done",
  user: ActiveUser,
  reg_id?: number,
  triage?: number
) {
  if (!reg_id || !triage || reg_id <= 0 || triage <= 0) {
    console.error("Error in passing required data");
    return {
      success: false,
      error: "Missing or invalid registration or triage ID.",
    };
  }
  const supabase = await createClient();
  // End any currently "serving" patient in this triage
  if (status === "serving") {
    const { error } = await supabase
      .from("queue")
      .update({ status: "done" })
      .eq("triage", triage)
      .eq("step", step)
      .neq("status", "skipped")
      .eq("served_by", user.id);

    if (error) {
      console.error("Error finalizing previous 'serving' status:", error);
      return { success: false, error };
    }
  }

  // Update this patient's queue status
  const { data, error } = await supabase
    .from("queue")
    .update({ status, served_by: user.id })
    .eq("registration", reg_id)
    .select();

  if (error) {
    console.error("Error updating queue status:", error);
    return { success: false, error };
  }

  if (!data || data.length === 0) {
    console.warn("No queue row found for update.");
    return { success: false, error: "No matching queue record found." };
  }
  return { success: true, data };
}
