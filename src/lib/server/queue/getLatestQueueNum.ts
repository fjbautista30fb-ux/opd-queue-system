"use server";
import { QueueStepsT } from "@/lib/constants/queue-steps";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { createClient } from "@/utils/supabase/server";

export const getLatestQueueNumberByPriority = async (
  prefix: string,
  triage: number,
  stepTo: QueueStepsT
): Promise<number> => {
  const formattedDatePH = getFormattedDatePH();
  const today = formattedDatePH.slice(0, 10);

  const supabase = await createClient();
  const { data: latestQueue, error } = await supabase
    .from("queue")
    .select("queue_code")
    .like("queue_code", `${prefix}-%`)
    .eq("date", today)
    .eq("triage", triage)
    .eq("step", stepTo)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !latestQueue?.queue_code) return 0;
  const parts = latestQueue.queue_code.split("-");
  const numberPart = Number(parts?.[parts.length - 1]);
  return isNaN(numberPart) ? 0 : numberPart;
};
