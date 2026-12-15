import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";

import { requireSupabase } from "@/features/auth/client";

/** Native Apple sign-in. Closing the Apple sheet is not an error. */
export async function signInWithApple() {
  const supabase = requireSupabase();

  // Apple gets the hash and Supabase gets the original, so a stolen token cannot be reused.
  const nonce = Array.from(Crypto.getRandomBytes(32), (b) => b.toString(16).padStart(2, "0")).join("");
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);

  let token: string | null;
  try {
    // We ask for the email only: Steady On does not need the user's name.
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    });
    token = credential.identityToken;
  } catch (error) {
    if ((error as { code?: string }).code === "ERR_REQUEST_CANCELED") return;
    throw error;
  }
  if (!token) throw new Error("Apple did not return an identity token.");

  const { error } = await supabase.auth.signInWithIdToken({ provider: "apple", token, nonce });
  if (error) throw error;
}
