"use server";

import { PassFormValues } from "@/components/dialog/change-password";
import { createClient } from "@/utils/supabase/server";

export async function changePasswordAction(formData: PassFormValues) {
  if (formData.newPassword !== formData.confirmPassword) {
    return { error: "New password and confirmation do not match." };
  }

  const supabase = await createClient();

  // Get currently signed-in user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return { error: "You must be logged in to change password." };
  }

  // Re-authenticate with current password
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: formData.currentPassword,
  });

  if (signInError) {
    return { error: "Current password is incorrect." };
  }

  // Update password
  const { error: updateError } = await supabase.auth.updateUser({
    password: formData.newPassword,
  });

  if (updateError) {
    return {
      error:
        "Failed to update password. Try again later. " + updateError.message,
    };
  }

  const { error: logoutError } = await supabase.auth.signOut();
  if (logoutError) {
    return {
      error: "Password changed but failed to log out. Please log out manually.",
    };
  }

  return { success: true };
}
