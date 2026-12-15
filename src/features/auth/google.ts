import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

import { requireSupabase } from "@/features/auth/client";

/** Google sign-in in the iOS secure sheet (PKCE). Closing the sheet is not an error. */
export async function signInWithGoogle() {
  const supabase = requireSupabase();
  // Must be in Supabase > Authentication > URL Configuration > Redirect URLs.
  const redirectTo = Linking.createURL("auth/callback");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success") return;

  const { code, error_description } = Linking.parse(result.url).queryParams ?? {};
  if (typeof code !== "string") {
    throw new Error(typeof error_description === "string" ? error_description : "No sign-in code returned.");
  }

  const exchanged = await supabase.auth.exchangeCodeForSession(
    code,
    data.flowId ? { flowId: data.flowId } : undefined,
  );
  if (exchanged.error) throw exchanged.error;
}
