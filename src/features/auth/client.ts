import { supabase } from "@/lib/supabase";

export function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not set up: fill in .env and restart with `npx expo start -c`.");
  }
  return supabase;
}
