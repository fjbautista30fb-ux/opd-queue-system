import { QueueStepsT } from "@/lib/constants/queue-steps";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { sortQueue } from "@/lib/helper/insertSort";
import { createClient } from "@/utils/supabase/client";

export const getQueue = async (step: QueueStepsT) => {
  const supabase = createClient();
  const today = getFormattedDatePH().split(" ")[0];
  const { data, error } = await supabase
    .from("queue")
    .select("*")
    .eq("date", today)
    .eq("step", step);
  if (error) throw new Error("Server error: cannot fetch initial queues");
  const finalData =
    step === "final" || step === "vital-sign" ? sortQueue(data) : data;
  return finalData ?? [];
};
