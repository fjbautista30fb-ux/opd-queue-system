"use server";

import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { createClient } from "@/utils/supabase/server";
import { QueueStepsT } from "@/lib/constants/queue-steps";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { sortQueue } from "@/lib/helper/insertSort";

export default async function getInitialQueue(
  triageId: number,
  step: QueueStepsT
) {
  const today = getFormattedDatePH().slice(0, 10);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("queue")
    .select("*")
    .eq("date", today)
    .eq("step", step)
    .eq("triage", triageId)
    .order("id", { ascending: true });
  if (error) console.error("Error fetching queue:", error);

  let rebuilt: QueueItem[] = [];
  if (step !== "initial") {
    if (data) {
      rebuilt = sortQueue(data || []);
    }
    return rebuilt;
  }
  return error ? [] : data;
}
