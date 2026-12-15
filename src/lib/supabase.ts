import "@/lib/web-crypto";

import { createClient } from "@supabase/supabase-js";

import { sessionStorage } from "@/lib/session-storage";

// Both values are public. Never add a secret or service_role key to the app.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** `null` until both values are in `.env`. */
export const supabase =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          storage: sessionStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
          flowType: "pkce",
        },
      })
    : null;
