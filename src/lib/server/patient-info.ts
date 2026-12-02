"use server";
import { createClient } from "@/utils/supabase/server";
import { PatientInfoFormData } from "@/schema/patient-info-schema";

export default async function savePatientInfo(data: PatientInfoFormData) {
  const supabase = await createClient();

  const { data: result, error } = await supabase
    .from("patient_info")
    .insert(data)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return result;
}

export async function getPatientInfoByRegId(reg_id: number) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("patient_info")
    .select("*")
    .eq("reg_id", reg_id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
