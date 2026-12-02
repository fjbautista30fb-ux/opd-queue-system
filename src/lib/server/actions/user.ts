"use server"; // Only server actions here!

import { revalidatePath } from "next/cache";
import supabaseAdmin from "@/utils/supabase/server-admin";
import { userSchema } from "@/schema/user";
import { createClient } from "@/utils/supabase/server";

export async function addUser(prevState: unknown, formData: FormData) {
  const supabase = await createClient();
  const result = userSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors,
    };
  }

  const user_id = result.data.id;
  const { data: role, error } = await supabase
    .from("role")
    .select("role_id")
    .eq("role", result.data.role)
    .limit(1)
    .single();

  if (error) throw error;

  if (user_id) {
    const { data: getUserId } = await supabase
      .from("user")
      .select("id")
      .eq("user_id", user_id)
      .limit(1)
      .maybeSingle();
    if (getUserId) {
      const { error } = await supabase
        .from("user")
        .update({ role: role.role_id, name: result.data.name.toUpperCase() })
        .eq("user_id", user_id);
      if (error) {
        return {
          serverError: "There is a problem updating user. " + error.message,
        };
      }
    } else {
      const { error } = await supabase
        .from("user")
        .insert({
          role: role.role_id,
          name: result.data.name.toUpperCase(),
          user_id,
        })
        .eq("user_id", user_id);
      if (error) {
        return {
          serverError: "There is a problem adding user. " + error.message,
        };
      }
    }
  } else {
    const { data: createUserData, error } =
      await supabaseAdmin.auth.admin.createUser({
        email: result.data.email,
        password: result.data.password,
        email_confirm: true,
      });

    if (error) {
      return {
        serverError: "There is a problem adding user. " + error.message,
      };
    }

    const userId = createUserData?.user?.id;
    const userEmail = createUserData?.user?.email;

    if (!userId) {
      return {
        serverError: "User was not created correctly. No ID returned.",
      };
    }

    const { error: errorAdd } = await supabase.from("user").insert({
      role: role.role_id,
      name: result.data.name.toUpperCase(),
      user_id: userId,
      email: userEmail,
    });

    if (errorAdd) {
      return {
        serverError: "There is a problem adding user. " + errorAdd.message,
      };
    }
  }

  revalidatePath("/manage/user");
  return { success: true };
}
