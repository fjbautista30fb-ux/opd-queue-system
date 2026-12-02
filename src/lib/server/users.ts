"use server";

import { createClient } from "@/utils/supabase/server";

export async function getUsers() {
  const supabase = await createClient();
  const { data: user } = await supabase.auth.getUser();
  const { data: users, error } = await supabase
    .from("user")
    .select("*")
    .neq("user_id", user.user?.id);
  if (error) throw error;

  return users || [];
}

export async function getRoles() {
  const supabase = await createClient();
  const { data: roles, error } = await supabase
    .from("role")
    .select("role_id, role");

  if (error) throw error;

  return roles || [];
}
