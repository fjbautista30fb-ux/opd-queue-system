"use server";
import { WarningSignFormData } from "@/schema/warning-sign-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllWarningSign() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("warning_sign")
    .select("*")
    .eq("status", true)
    .order("ws_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getWarningSignById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("warning_sign")
    .select("*")
    .eq("status", true)
    .eq("ws_id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createWarningSign(submittedData: WarningSignFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("warning_sign")
    .insert([submittedData])
    .single();

  if (error) throw error;
  return data;
}

export async function updateWarningSign(id: number, data: WarningSignFormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("warning_sign")
    .update(data)
    .eq("ws_id", id);

  if (error) throw error;
  return true;
}

export async function deleteWarningSign(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("warning_sign")
    .update({ status: false })
    .eq("ws_id", id);
  if (error) throw new Error(error.message);
}
