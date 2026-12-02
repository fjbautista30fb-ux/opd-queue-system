"use server";
import { ScreenToolFormData } from "@/schema/screen-tool-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllScreenTool() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("screen_tool")
    .select("*")
    .eq("status", true)
    .order("id", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getScreenToolById(st_id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("screen_tool")
    .select("*")
    .eq("status", true)
    .eq("st_id", st_id)
    .order("id", { ascending: true });

  if (error) throw error.message;
  return data;
}

export async function createScreenTool(submittedData: ScreenToolFormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("screen_tool")
    .insert([submittedData])
    .single();

  if (error) throw error.message;
  return data;
}

export async function updateScreenTool(id: number, data: ScreenToolFormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("screen_tool")
    .update(data)
    .eq("id", id);

  if (error) throw error;
  return true;
}

export async function deleteScreenTool(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("screen_tool")
    .update({ status: false })
    .eq("id", id);
  if (error) throw new Error(error.message);
}
