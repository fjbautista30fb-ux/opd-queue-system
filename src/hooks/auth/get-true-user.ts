import { createClient } from "@/utils/supabase/server";

export const getUserInfo = async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUserIdentities();

  const { data: userDetails, error } = await supabase
    .from("user")
    .select("*, role(*)")
    .eq("user_id", data?.identities[0]?.user_id)
    .limit(1)
    .maybeSingle();

  return !error ? userDetails : error.message;
};
