"use server";
import { ClinicFormData } from "@/schema/clinic-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllClinic() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clinic")
    .select("*")
    .eq("status", true)
    .order("clinic_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getClinicById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clinic")
    .select("*")
    .eq("status", true)
    .eq("clinic_id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createClinic(submittedData: ClinicFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clinic")
    .insert([submittedData])
    .single();

  if (error) throw error;
  return data;
}

export async function updateClinic(id: number, data: ClinicFormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("clinic")
    .update(data)
    .eq("clinic_id", id);

  if (error) throw error;
  return true;
}

export async function deleteClinic(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("clinic")
    .update({ status: false })
    .eq("clinic_id", id);
  if (error) throw new Error(error.message);
}
