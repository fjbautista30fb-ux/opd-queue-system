"use server";
import { TriageFormData } from "@/schema/triage-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllTriage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("triage")
    .select("*")
    .eq("status", true)
    .order("triage_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getTriageById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("triage")
    .select("*")
    .eq("status", true)
    .eq("triage_id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createTriage(submittedData: TriageFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("triage")
    .insert([submittedData])
    .single();

  if (error) throw error;
  return data;
}

export async function updateTriage(id: number, data: TriageFormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("triage")
    .update(data)
    .eq("triage_id", id);

  if (error) throw error;
  return true;
}

export async function deleteTriage(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("triage")
    .update({ status: false })
    .eq("triage_id", id);
  if (error) throw new Error(error.message);
}
