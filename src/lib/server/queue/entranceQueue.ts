"use server";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { createClient } from "@/utils/supabase/server";
import { getLatestQueueNumberByPriority } from "./getLatestQueueNum";
import { customAlphabet } from "nanoid";

/**
 * Get the last queue number for a given triage and table for today.
 * Returns the numeric part of the last queue code, or 0 if none found.
 */
export const getLastQueueItem = async (
  triage_id: number,
  table: string
): Promise<number> => {
  const supabase = await createClient();
  const today = getFormattedDatePH().slice(0, 10);

  const { data: lastQueueItem, error } = await supabase
    .from(table)
    .select("queue_code")
    .eq("triage", triage_id)
    .eq("date", today)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.warn("No previous queue for today or query failed:", error.message);
    return 0;
  }

  if (lastQueueItem?.queue_code) {
    // Extract the last numeric part after the last dash
    const match = lastQueueItem.queue_code.match(/-(\d+)$/);
    if (match) {
      const queueNumber = parseInt(match[1], 10);
      if (!isNaN(queueNumber)) return queueNumber;
    }
  }

  return 0;
};

/**
 * Insert a new registration row with a unique reference_id.
 * Retries up to maxAttempts if a collision occurs.
 */
const insertRegistration = async (selectedAT: string) => {
  const supabase = await createClient();
  const date = getFormattedDatePH().slice(0, 10);
  const nanoidNumeric = customAlphabet("0123456789", 10);
  const maxAttempts = 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const reference_id = nanoidNumeric();

    // Check for uniqueness
    const { data: existing, error: checkError } = await supabase
      .from("registration")
      .select("id")
      .eq("reference_id", reference_id)
      .maybeSingle();

    if (checkError) {
      throw new Error(
        "Failed to check reference_id uniqueness: " + checkError.message
      );
    }

    if (!existing) {
      // Insert new registration
      const { data, error } = await supabase
        .from("registration")
        .insert({
          date,
          appointment_type: selectedAT,
          reference_id,
        })
        .select()
        .single();

      if (error || !data) {
        throw new Error("Failed to insert registration: " + error?.message);
      }

      return data;
    }
  }

  throw new Error(
    "There's a problem in generating reference number, Please try again"
  );
};

/**
 * Delete a registration row by id (for rollback).
 */
const rollBackRegistration = async (reg_id: number) => {
  const supabase = await createClient();
  const { error } = await supabase
    .from("registration")
    .delete()
    .eq("id", reg_id);
  if (error) {
    console.error("Failed to rollback registration:", error.message);
  }
};

/**
 * Insert a new queue item and corresponding registration.
 * Rolls back registration if queue insert fails.
 */
export const insertQueueItem = async (
  triage_id: number,
  selectedAT: string
) => {
  const supabase = await createClient();
  const created_at = getFormattedDatePH();
  const date = created_at.slice(0, 10);
  const atInitial = selectedAT === "Online" ? "OA" : "WI";
  const queueCodeId = `T${triage_id}-${atInitial}`;

  // Run in parallel for performance
  const [lastQueueCode, regRes] = await Promise.all([
    getLatestQueueNumberByPriority(queueCodeId, triage_id, "initial"),
    insertRegistration(selectedAT),
  ]);
  const newQueueCode = Number(lastQueueCode) + 1;

  const queuePayload = {
    triage: triage_id,
    queue_code: `${queueCodeId}-${newQueueCode}`,
    registration: regRes.id,
    date,
    status: "waiting",
    step: selectedAT === "Online" ? "online" : "initial",
  };

  const { data: newQueue, error } = await supabase
    .from("queue")
    .insert(queuePayload)
    .select()
    .single();

  if (error) {
    await rollBackRegistration(regRes.id);
    throw new Error("Failed to insert queue item: " + error.message);
  }

  return { success: true, newQueue, ref_id: regRes.reference_id };
};
