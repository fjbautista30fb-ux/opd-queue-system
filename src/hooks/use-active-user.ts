import { createClient } from "@/utils/supabase/client";
import { useQuery } from "@tanstack/react-query";

export type ActiveUser = {
  u_id: number | null;
  id: string;
  email: string;
  // Add other user metadata properties here if needed, e.g.:
  user_metadata: {
    name?: string;
    is_active?: boolean;
  };
  role: {
    role_id: number;
    role: string;
    permissions: string[];
  };
};

export const fetchActiveSession = async (): Promise<ActiveUser> => {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUserIdentities();
  const userData = data?.identities[0];

  if (error) {
    console.error("Error fetching user:", error.message);
    throw new Error("Could not fetch active user");
  }

  if (userData) {
    const { data: userDetails, error: userError } = await supabase
      .from("user")
      .select("*, role(*)")
      .eq("user_id", userData?.user_id)
      .limit(1)
      .maybeSingle();
    if (userError) {
      console.error("Error fetching user profile:", userError.message);
      throw new Error("Could not fetch user profile");
    }

    // Combine Supabase auth user data with your custom user_metadata from the 'users' table
    return {
      u_id: userDetails?.id,
      id: userDetails?.user_id,
      email: userData?.identity_data?.email || "N/A",
      user_metadata: {
        name: userDetails?.name,
        is_active: userDetails.is_active,
      },
      role: userDetails?.role,
    };
  }

  return {
    u_id: null,
    id: "",
    email: "",
    user_metadata: {
      name: "",
      is_active: false,
    },
    role: {
      role_id: 0,
      role: "",
      permissions: [],
    },
  }; // No authenticated user
};

export const useQueryActiveSession = () => {
  const {
    data: user,
    isLoading,
    isError,
    refetch,
  } = useQuery<ActiveUser>({
    queryKey: ["active-session"],
    queryFn: fetchActiveSession,
    staleTime: 1000 * 60 * 60 * 1,
  });

  return {
    user,
    isLoading,
    isError,
    refetch,
  };
};
