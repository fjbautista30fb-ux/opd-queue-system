"use server";
import { RoleFormData } from "@/schema/role-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllRoles() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("role")
    .select("*")
    .eq("status", true)
    .order("role_id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getRoleById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("role")
    .select("*")
    .eq("status", true)
    .eq("role_id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createRole(submittedData: RoleFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("role")
    .insert([submittedData])
    .single();

  if (error) throw error;
  return data;
}

export async function updateRole(id: number, data: RoleFormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("role").update(data).eq("role_id", id);

  if (error) throw error;
  return true;
}

export async function deleteRole(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("role")
    .update({ status: false })
    .eq("role_id", id);
  if (error) throw new Error(error.message);
}
