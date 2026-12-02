// app/login/actions.ts
"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
interface Role {
  role: string;
  permissions: string[];
}
export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const supabase = await createClient();

  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  const user = authData.user;

  const { data: userData } = await supabase
    .from("user")
    .select("is_active, role(role, permissions)")
    .eq("user_id", user.id)
    .maybeSingle(); // <-- for the main user

  if (userData?.is_active === false) {
    await supabase.auth.signOut();
    throw new Error("Your account is inactive. Contact your administrator");
  }
  const userRole = userData?.role as unknown as Role;
  await supabase
    .from("user")
    .update({ is_online: true })
    .eq("user_id", user.id);
  if (
    userRole?.role === "SECURITY GUARD" &&
    userRole?.permissions.includes("entrance queue")
  )
    redirect("/queue/guard");
  revalidatePath("/", "layout");
  redirect("/dashboard");
}
