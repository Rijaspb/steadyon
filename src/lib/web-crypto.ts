import * as Crypto from "expo-crypto";

/*
 * Hermes has no WebCrypto. Without it, supabase-js silently uses the weaker
 * "plain" PKCE method, so give it the two functions it needs.
 */
const target = globalThis as unknown as { crypto?: Record<string, unknown> };
const webCrypto = (target.crypto ??= {});

webCrypto.getRandomValues ??= Crypto.getRandomValues;
webCrypto.subtle ??= {
  digest: (algorithm: string, data: BufferSource) => {
    if (algorithm !== "SHA-256") throw new Error(`Unsupported digest: ${algorithm}`);
    return Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data);
  },
};
