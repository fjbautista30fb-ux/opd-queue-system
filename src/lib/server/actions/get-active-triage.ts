"use server";

import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { FormData } from "@/lib/store/others/useStoreTriage";
import { createClient } from "@/utils/supabase/server";
import { getTriageById } from "../triage";

export default async function getActiveTriage(
  user_id: string
): Promise<FormData> {
  const supabase = await createClient();
  const today = getFormattedDatePH().split(" ");
  const { data: staffT, error } = await supabase
    .from("staff_triage")
    .select("id, triage")
    .eq("date", today[0])
    .eq("user", user_id)
    .limit(1)
    .order("id", { ascending: false })
    .maybeSingle();

  if (error || !staffT) {
    return {
      triage_id: 0,
      triage_name: "",
    };
  }
  const triage = await getTriageById(staffT?.triage);
  return {
    triage_id: triage.triage_id,
    triage_name: triage.triage_name,
  };
}
