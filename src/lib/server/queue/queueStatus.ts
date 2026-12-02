"use server";
import { QueueStepsT } from "@/lib/constants/queue-steps";
import { createClient } from "@/utils/supabase/server";

export const updateQueueStatusById = async (
  id: number,
  statusTo: "waiting" | "serving" | "skipped" | "done"
) => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUserIdentities();
  const userData = data?.identities[0];
  if (statusTo === "waiting") {
    const { error } = await supabase
      .from("queue")
      .update({ status: statusTo, served_by: null })
      .eq("id", id);
    if (error) return { error };
    return { success: true };
  }
  if (!userData) return { error: "No active user." };
  const { error } = await supabase
    .from("queue")
    .update({ status: statusTo, served_by: userData?.id })
    .eq("id", id);
  if (error) return { error };
  return { success: true };
};

export const updateQueueStatusByReg = async (
  regid: number,
  statusTo: "waiting" | "serving" | "skipped" | "done"
) => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUserIdentities();
  const userData = data?.identities[0];
  if (statusTo === "waiting") {
    const { error } = await supabase
      .from("queue")
      .update({ status: statusTo, served_by: null })
      .eq("registration", regid);
    if (error) return { error };
    return { success: true };
  }
  if (!userData) return { error: "No active user." };
  const { error } = await supabase
    .from("queue")
    .update({ status: statusTo, served_by: userData?.id })
    .eq("registration", regid);
  if (error) return { error };
  return { success: true };
};

export const updateToDoneExcept = async (id: number, step: QueueStepsT) => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUserIdentities();
  const userData = data?.identities[0];
  const { error } = await supabase
    .from("queue")
    .update({ status: "done" })
    .neq("id", id)
    .eq("status", "serving")
    .eq("served_by", userData?.id)
    .eq("step", step);
  if (error) return { error };
  return { success: true };
};
