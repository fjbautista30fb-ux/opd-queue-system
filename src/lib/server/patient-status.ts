"use server";
import { PatientStatusFormData } from "@/schema/patient-status-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllPatientStatus() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patient_status")
    .select("*")
    .eq("status", true)
    .order("ps_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getPatientStatusById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patient_status")
    .select("*")
    .eq("status", true)
    .eq("ps_id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createPatientStatus(
  submittedData: PatientStatusFormData
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patient_status")
    .insert([submittedData])
    .single();

  if (error) throw error;
  return data;
}

export async function updatePatientStatus(
  id: number,
  data: PatientStatusFormData
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("patient_status")
    .update(data)
    .eq("ps_id", id);

  if (error) throw error;
  return true;
}

export async function deletePatientStatus(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("patient_status")
    .update({ status: false })
    .eq("ps_id", id);
  if (error) throw new Error(error.message);
}
