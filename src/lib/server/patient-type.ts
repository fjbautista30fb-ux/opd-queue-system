"use server";
import { PatientTypeFormData } from "@/schema/patient-type-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllPatientType() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patient_type")
    .select("*")
    .eq("status", true)
    .order("priority_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getPatientTypeById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patient_type")
    .select("*")
    .eq("status", true)
    .eq("priority_id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createPatientType(submittedData: PatientTypeFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patient_type")
    .insert([submittedData])
    .single();

  if (error) throw error;
  return data;
}

export async function updatePatientType(id: number, data: PatientTypeFormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("patient_type")
    .update(data)
    .eq("priority_id", id);

  if (error) throw error;
  return true;
}

export async function deletePatientType(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("patient_type")
    .update({ status: false })
    .eq("priority_id", id);
  if (error) throw new Error(error.message);
}
