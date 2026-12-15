# 14 — Home, the plus pop-up and Settings (UI only)

## Goal

After the paywall the user lands on Home, with a floating bottom bar (Home left, big blue plus in the middle, Settings right). Home shows this month's total, a ring with the percentage, one card per chosen category (spent against the nudge amount) and recent orders. The plus opens a bottom sheet. Settings has the subscription, about and account rows. No data is saved anywhere new; spent is £0 until orders exist.

## Decisions

- **Real data:** categories and nudge amounts come from the saved spending (`loadSpending()` in `features/spending/store.ts`). Spent is £0 for now. "£X left before your nudges" = total of nudge amounts minus total spent; the ring percentage = total spent ÷ total of nudge amounts (capped at 100%).
- **Wording:** "nudge" only, never "limit". (The existing `AGENTS.md` word "limit" on Settings / the progress bar is updated to "nudge amount".)
- **Nudge reached:** when spent ≥ nudge amount, the bar turns amber with a small bell and "Nudge reached". **Open question:** `colors.css` only has a pale amber (`warning-bg` #fdf0d8), no strong amber for the bar and the "Nudge reached" text. AGENTS.md says no new colour values without asking, so please approve adding two colours (a solid amber for the bar, a dark amber for the text), or tell me which existing colours to use.
- **First-day state by default** ("Add your first order" card, no recent orders). A **development-only** "Show sample data" switch (`__DEV__` only, not rendered in production) swaps in the sample numbers and orders from the second image. The sample data lives in one file, `features/home/sample.ts`, used only behind that switch.
- **Navigation:** Expo Router `(tabs)` group with `index` (Home) and `settings`, with a custom floating bar. The plus is not a tab: it opens the sheet route `add-or-change` (form sheet / bottom sheet). The old placeholder `dashboard.tsx` is removed and its route replaced by `(tabs)`.
- **Who can reach Home:** returning users (as now). In development, "Start free trial" on the paywall goes to Home for any signed-in user (a `__DEV__`-only guard), so a new account can see it. **Before release this must be replaced by the real "payment succeeded" step**, so nobody can skip the paywall.
- **Ring without a new library.** `react-native-svg` is not installed and would need a new development build. I suggest drawing the ring with plain views (no dependency). If you prefer `react-native-svg` I will ask first, as AGENTS.md says, and tell you a new build is needed.
- **Category name:** the images say "Games and in-app" but the app's chip says "Games & in-app". I suggest keeping "Games & in-app" everywhere for one name. Tell me if you want the image wording.
- Pop-up options: "From a screenshot", "Type it in", "Add or change apps" (subtitle "N picked") and "Change your amounts" all show "Coming soon".
- Settings: Manage subscription, Restore purchases, Terms and privacy policy show "Coming soon"; Sign out really signs out; Delete my account asks "Are you sure?" and then shows "Coming soon" (it deletes nothing).
- Accessibility labels on the bar buttons, the ring ("73 percent of your nudges used") and every row. Empty, loading (spending still loading) and error cases covered.

## Out of scope

Supabase, saving orders, the screenshot scan, the real shield, RevenueCat, real delete-account.

## Steps (I stop after each one so you can test)

### Step 1: Bottom bar and Home
(Built. Amber colours `amber` and `amber-text` added to `colors.css` as approved; route is `(tabs)/home` because the root `index.tsx` already owns `/`.)
1. Add `features/home/totals.ts` (plain functions: totals, percentage, left, nudge reached) and `features/home/sample.ts`.
2. Add components: `FloatingBar`, `MonthCard` (with the ring), `CategoryCard` (bar, amber state, bell), `OrderRow`, `FirstOrderCard`.
3. Add the `(tabs)` group with `_layout.tsx`, `index.tsx` (Home) and a temporary empty `settings.tsx`; remove `dashboard.tsx`; update `_layout.tsx` guards and redirects; make the paywall's "Start free trial" go to Home in development only.
4. Checks: `tsc`, lint, iPhone bundle export, browser flow.

### Step 2: The plus pop-up
(Built as a native form sheet, route `add-or-change`, one fixed height of 70% so all four rows fit; the browser preview gets a Close button.)
5. Add the `add-or-change` sheet with the four options and "Coming soon" for each; the bar's plus opens it.

### Step 3: Settings
6. Build the Settings screen (three groups); Sign out works, Delete my account asks first.
7. Update `AGENTS.md`, fill in the report.

## Files to change

- New: `src/app/(tabs)/_layout.tsx`, `(tabs)/index.tsx`, `(tabs)/settings.tsx`, `src/app/add-or-change.tsx`, `src/features/home/totals.ts`, `src/features/home/sample.ts`, `src/components/floating-bar.tsx`, `month-card.tsx`, `category-card.tsx`, `order-row.tsx`, `first-order-card.tsx`, and small settings row/section components if existing `list-row.tsx` does not fit.
- Changed: `src/app/_layout.tsx`, `src/app/paywall.tsx`, `AGENTS.md`, this plan.
- Removed: `src/app/dashboard.tsx` (placeholder, no data in it).
- Not changed: tokens, `colors.css` (unless you approve an amber), `app.json`, database.

## Verification

Agent runs after each step: `npx tsc --noEmit`, `npx expo lint`, iPhone bundle export, a browser flow where possible.

You test on the iPhone:
- **Step 1:** finish onboarding, tap "Start free trial": you land on Home with the floating bar. Your real categories and nudge amounts show with £0 spent; the "left before your nudges" total equals the sum of your amounts. Turn on the dev "Show sample data" switch: total, ring, amber "Nudge reached" bar and recent orders appear; turn it off for the first-day card. The bar's Home and Settings buttons switch screens, and the bar floats above the content without hiding the last row when scrolled.
- **Step 2:** the plus opens the sheet; all four options say "Coming soon"; swipe down closes it.
- **Step 3:** Settings matches the image; Sign out returns to the welcome screen; Delete my account asks "Are you sure?" then "Coming soon"; everything else "Coming soon".

## AGENTS.md updates

- Home / tabs / pop-up / Settings structure and the "nudge" wording (never "limit"), including that Home reads categories and nudge amounts from the saved spending, and spent comes from orders later.
- **"Start free trial" going to Home is development-only. It must be replaced by the real "payment succeeded" step before release, so nobody can skip the paywall.**
- The "Show sample data" switch is `__DEV__` only.
- Update the folder layout (`(tabs)`, `add-or-change`) and replace "limit" wording on Settings with "nudge amount".

---

## Report (filled in after building)

- What changed: Home (`(tabs)/home.tsx`), floating bar, ring, amber colours, `add-or-change` sheet, Settings (`(tabs)/settings.tsx`, `components/settings-group.tsx`), dev-only paywall jump, AGENTS.md. `dashboard.tsx` removed.
- What was checked: after each step `tsc`, lint, iPhone bundle export and a headless browser flow; ring at 0/10/25/50/73/90/100%. You tested steps 1 and 2 on the iPhone.
- What was not checked / user must test: Settings on the iPhone (Sign out returns to welcome; Delete my account shows "Are you sure?" then "Coming soon"; other rows "Coming soon"). Nothing real is deleted or bought.
- Differences from the plan: Home route is `(tabs)/home` (root `index.tsx` owns `/`); sheet is a fixed 70% height; web preview has a Close button on the sheet.
