// src/hooks/useSignOutUser.ts

import { createClient } from "@/utils/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

export function useSignOutUser() {
  const queryClient = useQueryClient();

  return async function signOutUser() {
    const supabase = createClient();
    
    // Get current user before signing out
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Error signing out:", error.message);
      return { success: false, error: error.message };
    }
    
    // Clear all Zustand stores from localStorage EXCEPT triage and clinic data
    for (const key in localStorage) {
      if (key.startsWith("zustand") && 
          !key.includes("triage-store") && 
          !key.includes("zustand-current-clinic")) {
        localStorage.removeItem(key);
      }
    }
    
    // Update user online status
    if (user?.id) {
      await supabase
        .from("user")
        .update({ is_online: false })
        .eq("user_id", user.id);
    }

    queryClient.clear();
    window.location.href = "/";
    return { success: true };
  };
}
