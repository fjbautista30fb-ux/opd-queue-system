"use server";
import { StSymptomFormData } from "@/schema/st-symptom-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllStSymptom() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("st_symptom")
    .select("*")
    .eq("status", true)
    .order("id", { ascending: true });

  if (error) throw error;
  return data;
}
export async function getAllStSymptomByStId(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("st_symptom")
    .select("*, screen_tool(*)")
    .eq("status", true)
    .eq("st_id", id)
    .order("id", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function getStSymptomByStId(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("st_symptom")
    .select("*")
    .eq("status", true)
    .eq("id", id)
    .single();

  if (error) throw error.message;
  return data;
}

export async function createStSymptom(submittedData: StSymptomFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("st_symptom")
    .insert([submittedData])
    .single();

  if (error) throw error.message;
  return data;
}

export async function updateStSymptom(id: number, data: StSymptomFormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("st_symptom").update(data).eq("id", id);

  if (error) throw error;
  return true;
}

export async function deleteStSymptom(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("st_symptom")
    .update({ status: false })
    .eq("id", id);
  if (error) throw new Error(error.message);
}
