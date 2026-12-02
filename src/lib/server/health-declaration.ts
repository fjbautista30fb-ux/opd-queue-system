"use server";
import { HealthDeclarationFormData } from "@/schema/health-declaration-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllHealthDeclaration() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("health_declaration_symptom")
    .select("*")
    .eq("status", true)
    .order("hd_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getHealthDeclarationById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("health_declaration_symptom")
    .select("*")
    .eq("status", true)
    .eq("hd_id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createHealthDeclaration(
  submittedData: HealthDeclarationFormData
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("health_declaration_symptom")
    .insert([submittedData])
    .single();

  if (error) throw error;
  return data;
}

export async function updateHealthDeclaration(
  id: number,
  data: HealthDeclarationFormData
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("health_declaration_symptom")
    .update(data)
    .eq("hd_id", id);

  if (error) throw error;
  return true;
}

export async function deleteHealthDeclaration(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("health_declaration_symptom")
    .update({ status: false })
    .eq("hd_id", id);
  if (error) throw new Error(error.message);
}
