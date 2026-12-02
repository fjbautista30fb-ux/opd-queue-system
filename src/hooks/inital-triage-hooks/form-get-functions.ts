import { createClient } from "@/utils/supabase/client";

export async function getAllPatientTypeOption() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("patient_type")
    .select("*")
    .eq("status", true)
    .order("priority_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAllServicesByTriageOption(triage_id: number) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clinic_service")
    .select(
      "*, triage(triage_id, triage_name), clinic(clinic_id, clinic, clinic_code), service_availability(days, start_time, end_time)"
    )
    .eq("status", true)
    .eq("triage_id", triage_id)
    .order("service", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAllClinicOption() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clinic")
    .select("*")
    .eq("status", true)
    .order("clinic_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAllHealthDeclarationOption() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("health_declaration_symptom")
    .select("*")
    .eq("status", true)
    .order("hd_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAllStSymptomOption() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("screen_tool")
    .select("*, st_symptom(*)")
    .eq("status", true);
  if (error) throw error;
  const sorted = data.sort(
    (a, b) => (b.st_symptom?.length || 0) - (a.st_symptom?.length || 0)
  );

  return sorted;
}

export async function getAllWarningSignOption() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("warning_sign")
    .select("*")
    .eq("status", true)
    .order("ws_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAllTriageOption() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("triage")
    .select("*")
    .eq("status", true)
    .order("triage_id", { ascending: true });

  if (error) throw error;
  return data;
}
