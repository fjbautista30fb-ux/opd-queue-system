import { createBrowserClient } from "@supabase/ssr";

const supabaseAdmin = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_URL_SUPABASE_SERVICE_ROLE_KEY!
);

export default supabaseAdmin;
