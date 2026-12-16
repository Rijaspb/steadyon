# 15 — Supabase setup: keep sign-in and the user's setup after a restart

## Goal

A signed-in user's setup survives closing the app: their categories with usual and nudge amounts, and how many apps they picked, are saved in Supabase and loaded at start. A returning user with a saved setup goes to Home; one without goes to onboarding. No orders yet (plan 09 later).

## What exists today (checked, read-only)

- Sign in with Apple and Google through Supabase Auth is already built and tested (plan 06). The session is kept in secure storage on the phone, so you already stay signed in.
- The Supabase project has **no tables yet**: `profiles`, `orders`, `subscriptions`, `category_limits` all answered 404 when I checked with the public key. So you run the whole `supabase/setup.sql` once, on an empty project. (If it says something "already exists", tell me and I will give you a smaller script.)
- The spending is saved only on the phone (App Group). The picked-apps count is only in memory, so it shows "None picked yet" after a restart.
- Routing decides "new or returning" from sign-in timestamps (`is-new-user.ts`), not from saved setup.

## Decisions

- **`category_limits` is not in AGENTS.md yet** (you wrote "as in AGENTS.md"): I define it here and add it there. Columns: `user_id` (to `profiles`, cascade delete), `category` (`takeaway`, `shopping` or `games`), `usual_pence`, `nudge_at_pence`, primary key (`user_id`, `category`). Money is whole pence (the pound fields ×100). The table name says "limit" because you chose it; the app screens keep saying "nudge".
- **Row-level security + grants:** one policy "own category limits" (`auth.uid() = user_id`), and `select, insert, update, delete` granted to `authenticated` only; nothing to `anon`.
- `orders.category` check gets `'games'`.
- **Picked-apps count** is a new column on `profiles`: `picked_apps_count integer not null default 0 check (>= 0)`. AGENTS.md says not to change tables without asking, so **please confirm this column**. The user may update only this column (and the existing `monthly_limit_pence`) on their own profile, as now; they still cannot touch `nudge_token`.
- **Only counts and amounts go to Supabase. Never app names or the picker selection** (Apple does not give names, and "Private by design" promises it). The picker selection itself stays on the phone.
- **Supabase is the source of truth** for the setup when signed in. The App Group copy (`steadyon-spending`) stays as a copy for the shield and as a fallback when Supabase cannot be reached. This changes the AGENTS.md rule that the spending "stays on the phone", so I update that rule.
- **Home or onboarding (your answer):** not "has a category_limits row". A new column `profiles.onboarding_done_at` (timestamp, empty until set) is set when the user reaches the paywall. Signed in with it set → Home; otherwise → onboarding. The paid check comes later. (The user can write this column on their own profile; it only steers routing, and the real paid check will be separate and server-side.)
- **Save timing:** categories and amounts are saved when the user taps Continue on the spending page (replace the set: upsert the ticked ones, delete the unticked ones). The count is saved when the picker page finishes. In development, the fake sample list never saves a count.
- **If Supabase cannot be reached** at start: a small "We couldn't load your setup" screen with Try again and Sign out (no wrong redirect to onboarding).
- **One place for setup data:** a `SetupProvider` (like the session one) loads the setup once after sign-in and shares it with Home, the paywall and the pop-up, instead of each screen loading on its own.
- **Dev rules stay:** in development any signed-in user can open onboarding and Home (existing `__DEV__` guards).

## Out of scope

Orders and their saving (plan 09), the screenshot scan, the shield, RevenueCat and the paid check, real delete-account.

## Secrets and values

- I will never use or ask for the service-role key or the database password. The app only uses `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, which are **already in your `.env`**; **you do not need to paste anything new.** `.env` stays out of git. (Google sign-in holds no client IDs in the app; Apple and Google are switched on in the Supabase dashboard, already done.)
- I never run SQL against your project. You run it in the SQL Editor.

## Steps

1. **SQL (written by me, run by you).** Update `supabase/setup.sql`: `'games'` in the orders category check; `picked_apps_count` on `profiles` (+ column grant); `category_limits` table, RLS policy and grants. Update the AGENTS.md database block to match.
   **How you run it:** open the Supabase dashboard → your Steady On project → **SQL Editor** (left menu) → **New query** → open `supabase/setup.sql` in your editor, copy everything, paste, press **Run**. You should see "Success. No rows returned". Then open **Table Editor**: you should see `profiles`, `orders`, `subscriptions` and `category_limits`, each marked with row-level security enabled. The script is one transaction, so if anything fails nothing is half-created; copy me the error text (no keys).
2. **Sign-in check.** No new sign-in code. After step 1, sign in on the iPhone and confirm a `profiles` row appears for you (the script also back-fills users who signed in earlier).
3. **Setup store.** Add `features/setup/` (remote read/write for `category_limits` and `profiles.picked_apps_count`, plus `SetupProvider` / `useSetup`). `features/spending/store.ts` and `store.ios.ts` write to Supabase and the App Group, and read from Supabase with the App Group as fallback.
4. **Save on the pages:** spending page saves to `category_limits` on Continue; picker page saves the count. The pop-up, paywall and Home read from `useSetup()` instead of memory.
5. **Routing:** replace `isNewUser` in `_layout.tsx` and `index.tsx` with "onboarding done" (`profiles.onboarding_done_at` is set, which happens when the user reaches the paywall): signed out → welcome; signed in and loading → splash stays; error → retry screen; done → Home; not done → onboarding. Remove `is-new-user.ts` if nothing else uses it.
6. Checks, AGENTS.md updates, report.

## Files to change

- Changed: `supabase/setup.sql`, `AGENTS.md`, `src/app/_layout.tsx`, `src/app/index.tsx`, `src/app/(onboarding)/spending.tsx`, `src/app/(onboarding)/pick-apps.tsx`, `src/app/(tabs)/home.tsx`, `src/app/paywall.tsx`, `src/app/add-or-change.tsx`, `src/features/spending/store.ts`, `store.ios.ts`, `src/features/apps/picked-count.ts`.
- New: `src/features/setup/remote.ts`, `src/features/setup/provider.tsx`, `src/app/setup-error.tsx` (retry screen).
- Removed (if unused): `src/features/auth/is-new-user.ts`.
- Not changed: `.env` (you edit it, I never read its values into chat), `app.json`, design tokens.

## Verification

Agent runs: `npx tsc --noEmit`, `npx expo lint`, iPhone bundle export, a browser flow with a fake session (routing with and without setup, the retry screen). I cannot test real Supabase writes without your session, so the real saving is for you to check on the iPhone.

You test on the iPhone:
1. Run the SQL (step 1) and check Table Editor.
2. Sign out, sign in again (Apple, then Google): you reach onboarding as a new user.
3. Pick apps, tick chips, set amounts, Continue. In Table Editor → `category_limits` you see one row per ticked category in pence (e.g. £90 = 9000) for your user; `profiles.picked_apps_count` matches your picker.
4. Finish onboarding (dev: "Start free trial" to Home). Close the app completely and reopen: you stay signed in and land on **Home** with your real categories and nudge amounts; the pop-up says "N picked".
5. Sign out and back in: straight to Home (setup exists), not onboarding.
6. Untick a category in onboarding (dev "Try onboarding") and Continue: its row disappears from `category_limits`.
7. Turn on aeroplane mode and open the app: the retry screen appears (not onboarding); turn it off and Try again works.
8. Sign in with a second account that has no setup: it goes to onboarding.

## AGENTS.md updates

- Database block: `category_limits` table and `profiles.picked_apps_count`, `profiles.onboarding_done_at`, `'games'` in the orders check; note the new grants.
- Replace "the spending stays on the phone" with: Supabase is the source of truth, the App Group copy is for the shield and as a fallback; only counts and amounts are stored, never app names.
- Routing rule: signed-in users go to Home if `profiles.onboarding_done_at` is set (set on reaching the paywall), otherwise to onboarding; the timestamp check is gone.

---

## Report (filled in after building)

- What changed: new `features/setup/` (remote.ts, provider.tsx, route.ts), `setup-error.tsx` screen, `_layout.tsx` and `index.tsx` route by `onboarding_done_at`, the paywall writes it, Home/nudge/paywall/pop-up/spending/picker read and write through `useSetup()`, `spending/store*` became `local*`, `is-new-user.ts` and `picked-count.ts` removed, `supabase/setup.sql`, AGENTS.md.
- What was checked: `tsc`, lint, iPhone bundle export; headless browser with a fake session (Supabase refuses): retry screen shows, Try again stays on it, Sign out returns to welcome. You tested step A on the iPhone (rows saved, unticking removes the row, Home after restart).
- What was not checked / user must test: step B on the iPhone with a real session (see the test list); the paywall writing `onboarding_done_at`.
- Differences from the plan: `onboarding_done_at` replaces the "has setup" check (your answer 4); reaching the paywall writes it to Supabase only, and routing uses it on the next start (otherwise the paywall would be removed from under the user in production); the paywall is in its own route group so it stays reachable after onboarding is done.
