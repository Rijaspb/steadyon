# 06 — Sign in with Apple and Google

## Goal

Tapping "Continue with Apple" or "Continue with Google" really signs the user in. They stay signed in after closing the app, signed-out users cannot reach signed-in screens, and they can sign out.

## Decisions

- **Apple:** the native iPhone sheet (`expo-apple-authentication`), then `signInWithIdToken`. A new random nonce each time: Apple gets its SHA-256 hash, Supabase gets the original.
- **Google (user's choice):** iOS secure sign-in sheet (`expo-web-browser`) with `signInWithOAuth` and PKCE. No Google keys in the app and no security check turned off. This replaces "native Google sign-in" and "Google client IDs" in AGENTS.md.
- **Session storage:** encrypted. A random AES key is kept in the iPhone keychain (`expo-secure-store`) and the encrypted session in `expo-sqlite/kv-store`. On web (preview only) it uses `localStorage`.
- **Keys in the app:** only the Supabase URL and publishable key, read from `.env`. No secrets.
- **Data minimisation:** we do not save the user's name from Apple.
- **Sign out:** this device only (`scope: 'local'`).
- **Database:** `supabase/setup.sql`. Same tables as AGENTS.md, plus permissions (needed since 30 October 2026 for the app to reach new tables). Users can change only `monthly_limit_pence` on their profile.
- **New packages:** `@supabase/supabase-js`, `expo-apple-authentication`, `expo-crypto`, `expo-secure-store`, `expo-sqlite`, `aes-js`, `expo-dev-client` (for your own iPhone build).

## Out of scope

- Delete my account (next plan, needed before App Store release, includes removing Apple's token).
- Paywall, RevenueCat, onboarding questions, Settings screen, backend.
- Running an EAS build.

## Steps

1. Read the current docs for each package, and the Supabase changelog.
2. Work on a new branch, `feat/auth`.
3. Install the packages with `npx expo install`.
4. `app.json`: add `ios.bundleIdentifier` (`com.getsteadyon.app`), `ios.usesAppleSignIn` and the `expo-apple-authentication` plugin. Add `eas.json` with a development profile.
5. `src/lib/supabase.ts` and session storage (`session-storage.ts`, `session-storage.web.ts`).
6. `src/features/auth/`: Apple sign-in, Google sign-in, sign out, and a session provider.
7. `src/app/_layout.tsx`: `Stack.Protected`, so signed-out users see only welcome and signed-in users see only onboarding.
8. Welcome screen: connect the two buttons, show a loading state, ignore cancel, and show a friendly error.
9. Onboarding placeholder: add a temporary "Sign out" button.

## What you do (dashboards)

1. **SQL:** Supabase > SQL Editor, paste `supabase/setup.sql`, run.
2. **`.env`:** copy the two lines from `.env.example` and fill them in.
3. **Apple provider:** Authentication > Providers > Apple > Client IDs: `com.getsteadyon.app`.
4. **Google provider:** Client ID and secret from a Google "Web application" OAuth client. Its authorised redirect URI is the Supabase callback URL shown on that provider page. The secret stays in Supabase.
5. **Redirect URLs:** Authentication > URL Configuration, add `steadyon://auth/callback`. For Expo Go testing also add the `exp://…/--/auth/callback` address the app uses, and remove it before release.
6. **Keep "Skip nonce check" off.**
7. **Apple build:** `npx eas-cli@latest build --profile development --platform ios` (needs your Apple Developer account).

## Verification

- Agent: `npx expo lint`, `npx tsc --noEmit`, `npx expo-doctor`, search the code and git for keys, web preview loads.
- Agent, once `.env` is filled: a signed-out request to the three tables is refused.
- You, on the iPhone: Google sign-in (Expo Go or your build), Apple sign-in (your build), cancel both, close and reopen the app (still signed in), sign out, airplane mode shows a friendly error.

## AGENTS.md updates

- Google sign-in uses the secure browser sheet with PKCE; no Google client IDs in the app.
- Env names: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- The full SQL, including permissions, lives in `supabase/setup.sql`. New tables need explicit grants.

---

## Report (filled in after building, 15 December 2026)

- What changed:
  - `src/lib/`: `supabase.ts`, encrypted `session-storage.ts` (and `.web.ts`), `web-crypto.ts` (and `.web.ts`), `aes-js.d.ts`.
  - `src/features/auth/`: `apple.ts`, `google.ts`, `sign-out.ts`, `session.tsx`, `client.ts`.
  - `src/app/`: `_layout.tsx` (protected screens), `index.tsx`, `(auth)/welcome.tsx`, `(onboarding)/apps.tsx` (temporary sign-out).
  - `app.json` (bundle ID, Apple sign-in, plugins), `eas.json`, `package.json`, `.gitignore`, `.env.example`, `supabase/setup.sql`, `.mcp.json`, `AGENTS.md`.
- What was checked:
  - `tsc`, lint and expo-doctor pass. The iPhone and web bundles export.
  - Apple and Google are enabled in Supabase, and Google's sign-in address redirects to Google.
  - No keys in any file git would commit. `.env` is ignored.
  - The AES round trip used by the session storage (library only, not on a phone).
- What was not checked / user must test:
  - No sign-in has been tried. Apple, Google, staying signed in and sign-out need the iPhone.
  - The web preview was not opened in a browser.
  - `supabase/setup.sql` had not been run, so table permissions are untested.
- Differences from the plan:
  - Added `web-crypto.ts`: without it supabase-js uses the weaker "plain" PKCE method on iPhone.
  - One encryption key with a new random counter per write, instead of a new key per write.
- Fixed after first phone test: signing in or out left a blank screen. `Stack.Protected` now has `redirectTo`. Checked in a hidden browser with a fake session.
