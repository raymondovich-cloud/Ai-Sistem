import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";

export const SUPABASE_URL = "https://vyrbjbmxtqahtwmnulmu.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bY3bOq9vLJth_I1HoeH28A_bv6l05YQ";
export const AUTH_REDIRECT_URL = "https://ai-sistem.ru/auth/";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: "implicit",
  },
});
