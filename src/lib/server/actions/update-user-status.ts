"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleUserStatus(prevState: unknown, formData: FormData) {
  const userId = formData.get("userId") as string;
  const currentStatus = formData.get("is_active") as string;

  const isActive = currentStatus === "true"; // convert to boolean
  const supabase = createClient();

  const { error } = await (await supabase)
    .from("user")
    .update({ is_active: !isActive })
    .eq("user_id", userId);

  if (error) return { error: error.message };

  revalidatePath("/manage/user");
  return { success: true };
}
