# 16 — Change your apps and your amounts (from the plus pop-up)

## Goal

The two "Your setup" options in the plus pop-up work. "Add or change apps" opens Apple's picker with the current choice ticked; "Change your amounts" opens the "Add your spending" page filled with the saved chips and amounts. Both are the pages we already built, in an edit mode, with no new designs. Saving goes back to Home, which shows the new numbers straight away.

## Git check

Plan 15 step B is committed (`35dc1cf`); the working tree was clean when I checked. Nothing is pushed.

## Decisions

### Where the edit pages live
- The onboarding pages are locked for finished users in a release build, so editing cannot open them. The page bodies move out of `src/app/` into shared screens (AGENTS.md: no non-screen code in `src/app/`):
  `src/features/apps/pick-apps-screen.tsx` and `src/features/spending/spending-screen.tsx`, each taking `mode: "onboarding" | "edit"`.
- Thin routes: the existing onboarding routes pass `"onboarding"`; new routes `src/app/edit-apps.tsx` and `src/app/edit-amounts.tsx` pass `"edit"` and are registered in the same guarded group as Home.
- In edit mode there are **no progress dashes**, only the back arrow. (`StepHeader` with `total={0}` shows no dashes; I add that small case so it does not read "Step 0 of 0".)
- From the pop-up I use `router.replace` to the edit page, so the sheet goes and the back arrow lands on Home. If replacing a sheet with a full screen looks wrong on the iPhone, I switch to "dismiss the sheet, then push" (small change).

### Add or change apps
- Opens the picker with the same selection id as onboarding (`steadyon-apps`), so the current choice is ticked.
- Button **Save** (not Continue). On Save: `savePickedCount(count)` to `profiles.picked_apps_count` (counts only), then back to Home. The pop-up then says the new "N picked" because it reads the shared setup. Apple's picker keeps the selection for the shield by itself (App Group, same id), so Save also "updates the saved selection for the shield".
- **Cancel must change nothing.** The picker library saves every tick the moment it happens, so "cancel" needs an undo: when the page opens I keep a snapshot of the saved selection (`getFamilyActivitySelectionId`) and, if the user leaves without saving (back arrow or swipe back), put it back (`setFamilyActivitySelectionId`). No names are read.
- Screen Time permission is already given; if it was turned off, the same "Screen Time is off" state shows with Try again and a Cancel that goes back. The development sample list (Expo Go) never saves and just goes back.
- Failure to save the count shows "We couldn't save that. Please try again." and stays.

### Change your amounts
- Opens "Add your spending" filled from the shared setup (the saved chips and amounts from Supabase) **every time it opens**, not from the onboarding memory, so unsaved edits from last time never come back. In edit mode the typed values live only in the page (not in the onboarding draft memory), so the back arrow discards them and onboarding is not disturbed.
- Button **Save**. Same rules as onboarding: at least one category, both amounts above £0; it saves exactly the ticked set to `category_limits` in whole pence (add, update, remove unticked) through the existing `saveSpending`, which also refreshes the phone copy for the shield and updates the shared setup, so Home shows the new amounts and "left before your nudges" at once. Failure shows "We couldn't save that. Please try again."
- The "N apps picked" line stays as it is.

### Rules kept
- Editing never touches `onboarding_done_at` and never routes through onboarding.
- The phone copy for the shield is refreshed after every successful save (spending: existing code; apps: the picker's own App Group save plus the count).
- The paywall link "Change your apps any time" stays "Coming soon".
- No app names anywhere; only counts, categories and amounts.

## Out of scope

Orders, the screenshot scan, the shield code, RevenueCat, changing the paywall link.

## Steps (I stop after each so you can test)

### Step 1: Change your amounts
1. Move the spending page body into `features/spending/spending-screen.tsx` with `mode`; onboarding route becomes a thin wrapper.
2. Edit mode: initial chips and amounts from `useSetup().spending`, local-only state, "Save", no dashes, back discards, on success `router.back()`.
3. Add `src/app/edit-amounts.tsx`, register it, make the pop-up row open it (`replace`).
4. Checks, then you test.

### Step 2: Add or change apps
5. Move the picker page body into `features/apps/pick-apps-screen.tsx` with `mode`; onboarding route becomes a thin wrapper.
6. Edit mode: snapshot and restore the selection, "Save" saves the count then goes back, "Cancel" paths, no dashes.
7. Add `src/app/edit-apps.tsx`, register it, make the pop-up row open it.
8. Checks, AGENTS.md updates, report; then you test.

## Files to change

- New: `src/features/spending/spending-screen.tsx`, `src/features/apps/pick-apps-screen.tsx`, `src/app/edit-amounts.tsx`, `src/app/edit-apps.tsx`.
- Changed: `src/app/(onboarding)/spending.tsx` and `pick-apps.tsx` (thin wrappers), `src/app/add-or-change.tsx`, `src/app/_layout.tsx`, `src/components/step-header.tsx`, `src/features/apps/screen-time.ios.tsx` and `screen-time.tsx` (snapshot and restore the selection), `AGENTS.md`, this plan.
- Not changed: the database (no new SQL), `.env`, design tokens, the paywall.

## Verification

Agent runs after each step: `npx tsc --noEmit`, `npx expo lint`, iPhone bundle export, and a headless browser flow with a fake session (screens open, Save disabled rules, back arrow). I cannot test real saving or Apple's picker here; those are for you.

You test on the iPhone:
- **Change your amounts:** plus → "Change your amounts" opens the spending page with your saved chips and amounts and no dashes. Change a nudge amount, press Save: you land on Home and the card, total and "£X left before your nudges" show the new numbers at once; in Table Editor `category_limits` has the new pence. Untick a category and Save: its card disappears from Home and its row from the table. Try to untick everything: Save stays disabled. Change something then press the back arrow: Home is unchanged, and reopening shows the saved values, not your unsaved ones. Fully close and reopen the app: the new amounts are still there. `profiles.onboarding_done_at` has not changed. Turn on aeroplane mode, press Save: "We couldn't save that".
- **Add or change apps:** plus → "Add or change apps" opens Apple's picker with your earlier choice ticked and no dashes. Add one app and press Save: back on Home, plus pop-up says the new count, `profiles.picked_apps_count` matches. Open it again, change the selection, press the back arrow: reopen and confirm the selection and the count are exactly as before (this is the undo; please check it carefully, it is the part I am least sure of on a real device). Fully close and reopen: the count stays.
- Neither flow ever shows onboarding, the dashes, or an app name. The paywall link still says "Coming soon".

## AGENTS.md updates

- Edit mode: "Add or change apps" and "Change your amounts" reuse the onboarding screens (`features/apps/pick-apps-screen.tsx`, `features/spending/spending-screen.tsx`) from routes `edit-apps` and `edit-amounts`, with "Save", no dashes, and discard on back; editing never changes `onboarding_done_at`.
- The picker saves each tick immediately, so cancelling restores a snapshot of the selection.
- The shield's data (spending copy and picker selection) is refreshed after every successful save.

---

## Report (filled in after building)

- What changed: shared screens `features/spending/spending-screen.tsx` and `features/apps/pick-apps-screen.tsx` with `mode`; thin routes for onboarding; new routes `edit-amounts` and `edit-apps`; pop-up rows open them (replace); `StepHeader` hides dashes when `total` is 0; `screen-time` gained `snapshotSelection` / `restoreSelection`; AGENTS.md.
- What was checked: `tsc`, lint, iPhone bundle export after each step. Step 1 (amounts) tested by you on the iPhone.
- What was not checked / user must test: step 2 on the iPhone (Apple's picker, saving the count, and above all the undo when leaving without saving: whether Apple's picker view writes its own state again after the page closes). No browser flow was possible (a fake session cannot reach Home).
- Differences from the plan: none so far. If the undo does not hold on a real device, the fallback is to hold the picker's changes until Save instead of undoing them.

## Count fix (after step 2)

The picker's counts include categories: when a whole category counts as picked, Apple returns a category token (for example the user ticked the category row, or only one app of that category is installed). With `includeEntireCategory=true` (kept as is, not to be turned off) it then also returns that category's apps as application tokens, so the setting works from category to apps. It is not what adds a category when someone ticks one app. Because of this, `profiles.picked_apps_count` stores only the count of application tokens, and every screen says "N apps picked" from one helper (`features/apps/picked.ts`). The picker page keeps Apple's full wording: one app in Games shows "1 app and 1 category selected", one app in a category with many apps installed shows "1 app selected". Whether the shield should use application tokens only or category tokens too is open: see the note in `prompts/08-app-picker.md`.
