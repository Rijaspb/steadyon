# 09 — Orders: type one in, save it, and make Home real

*Updated 16 December 2026. The first version of this plan (14 December) was written before the tabs, Home, Settings and the Supabase setup existed, and was put on hold. This version replaces it. The old open questions are answered by what was built since: the look is Figtree / light / `colors.css`; Home, the plus pop-up and Settings exist; `supabase/setup.sql` has been run.*

## Goal

The user can type in an order, it is saved to Supabase, and Home shows real numbers: this month's total, the ring, "left before your nudges", each category's spent amount and bar, the amber "Nudge reached" state, and the latest orders. Orders can be edited and deleted. No screenshot scan yet.

## What I found (read-only)

- **`src/features/scan/merchants.ts` does not exist yet.** AGENTS.md describes it (10 shops with aliases and categories). This plan creates it with that table; the screenshot plan reuses it later.
- **The phone copy for the shield (your point 7):** today the app only keeps the *spending* copy (`steadyon-spending`, from `features/spending/local*.ts`). **No totals and no shield text are written anywhere yet**, and the shield itself is not built. So nothing is "already in step"; see decision 5.
- **Database:** `orders` already allows `games`, has the row-level security policy and the grants (select, insert, update, delete), and `month_totals()` exists in `supabase/setup.sql` (which you ran). **No new SQL is needed.** Months use UK time in `month_totals()`.
- Home currently takes the totals from `monthTotals(spending, spent)` with `spent` always empty, plus the development-only sample switch.

## Decisions

### The form (Type it in)
- A **full page** like the two edit pages (back arrow, no dashes, button at the bottom, keyboard-friendly), opened from the plus pop-up by replacing the sheet. Route `log-order`; the same route with an `id` edits an existing order.
- **Shop:** a text field with suggestion chips from `merchants.ts` (all shops when empty, filtered as you type). Free typing is allowed. Typing or picking a known shop (by name or alias) pre-selects its category; the user can change it. Max 40 characters.
- **Amount:** `£` field, pounds with up to two decimals (`12.50`), turned into whole pence by reading the text, never with floats. Must be more than £0; above £10,000 says "That looks too high. Check the amount."
- **Date:** today by default, cannot be in the future. **No new dependency:** chips "Today" and "Yesterday", and "Another day" that shows a UK-format field (`DD/MM/YYYY`, checked for a real date). *Decision 1 below.* Today saves the current time; another day saves that day at 12:00 UTC, so it is the same UK day all year and never slips into the wrong month.
- **Category:** chips Takeaways, Shopping, Games & in-app. **The form never creates `other` orders** (only three chips): for a shop we don't know, the user must choose a chip before Save is enabled. *Decision 3.*
- **Save order**, source `'manual'`. Validation: shop not empty, amount above £0, category chosen, date valid and not in the future. Failure shows "We couldn't save that. Please try again." and keeps everything typed.
- **Duplicates (AGENTS.md rule):** before saving a *new* order, if the user already has one with the same shop (ignoring case), same amount and same UK day, ask "Looks like you already added this. Add it again?" with Add it again / Cancel.

### Home
- A new `OrdersProvider` (like the setup provider) loads, after sign-in: `month_totals()` and the latest 10 orders. It exposes add / update / delete, and **reloads both after every change**, so Home is correct straight after saving or deleting. It also reloads when the app comes back to the front (so it moves on with the month).
- **"This month" total** = everything spent this month, in any category. **Ring, "left before your nudges" and the category bars use only the categories the user set up** (those that have a nudge amount). If an order is in a category without a nudge, the form shows a small note ("You haven't set a nudge for Games. You can add one in Change your amounts.") and the order still saves and counts in the total. *Decision 2.*
- The amber "Nudge reached" state works from the real spent amounts.
- **Recent orders:** the latest 10 (shop, amount, "Today" / "Yesterday" / "13 Dec"), from any month. Tapping one opens the form to edit it; the form has **Delete order**, which asks "Are you sure?" first.
- **First-day card** ("Add your first order") shows only when there are **no orders this month**. (The Recent list still shows older orders if there are any.)
- Loading, error ("We couldn't load your orders" with Try again) and empty states for the orders part of Home; the rest of Home keeps working.

### Sample switch (your point 6)
**I recommend removing it** at the end of step 3, once real data shows. Real orders can now produce every state (typing a £90 takeaway reaches "Nudge reached"), and the switch adds a second code path that could hide a real-data bug. The development-only "Try onboarding" button stays. Until then it keeps working. *Decision 4.*

### Phone copy for the shield (your point 7)
Since nothing writes totals yet, I propose that after every load and every add / edit / delete the app writes a small copy to the App Group: `steadyon-month` = `{ month: "2026-12", spentPence: { takeaway, shopping, games }, orderCount }` (through `features/orders/local*.ts`, same pattern as the spending copy; memory only in Expo Go and the browser). **Only amounts, categories and the month: no shop names, no app names.** Building the shield *text* from it ("£86 on takeaways and £40 on shopping in December. Still ordering?") belongs to the shield plan. *Decision 5.*

### Rules kept
Only the amount, the shop name the user typed or picked, the category, the date and the source are stored. No screenshots, no app names from Apple's picker. "Nudge" wording, never "limit". Money is whole pence in the database; shown as `£12.50`, and whole pounds in the cards as now.

## Questions for you (please answer before I build)

1. **Date control.** My recommendation: no new dependency (Today / Yesterday chips + a typed `DD/MM/YYYY` for another day). The alternative is a native date picker (`@react-native-community/datetimepicker` or `@expo/ui`), which AGENTS.md says I must ask before adding and which needs a new development build.
2. **Orders in a category with no nudge amount:** total counts everything, ring/left/bars only the set-up categories, plus a note in the form. OK?
3. **Unknown shops must get a category chip** (no automatic `other`; the form has only the three chips). OK?
4. **Remove the sample switch** at the end of step 3 (recommended)?
5. **Write `steadyon-month` to the App Group now**, shield text later?

## Out of scope

The screenshot scan, the real shield (and its text), RevenueCat, seeing all orders (only the latest 10), changing the paywall.

## Steps (I stop after each so you can test)

### Step 1: Real numbers on Home (reading only)
1. Add `features/scan/merchants.ts` (the AGENTS.md table, aliases, categories) and `findMerchant(text)`.
2. Add `features/orders/`: money helpers (`parsePounds`, `formatPence` reuse), date helpers (UK day, "Today"/"Yesterday"/"13 Dec"), `remote.ts` (month totals, latest orders), `provider.tsx` (`OrdersProvider`, `useOrders`, reload on foreground), `local.ts` / `local.ios.ts` (`steadyon-month` copy).
3. Home reads totals and recent orders from `useOrders()`; first-day card only when no orders this month; loading / error / empty states. Sample switch still works.
4. Checks. **You test by adding a row by hand in Supabase Table Editor** (steps below), because the form comes next.

### Step 2: Type it in, and save
5. Add `src/app/log-order.tsx` and the form screen in `features/orders/order-form-screen.tsx` (shop, amount, date, category, validation, duplicate check, save, failure keeps input); register the route; the pop-up's "Type it in" opens it.
6. `addOrder` in the provider writes to `orders`, reloads, and refreshes the phone copy.
7. Checks, then you test.

### Step 3: Edit, delete, clean up
8. Tapping a recent order opens the form in edit mode (Save changes, Delete order with "Are you sure?"); `updateOrder` / `deleteOrder` reload and refresh the phone copy.
9. Remove the sample switch and `features/home/sample.ts` (if you agree). Update AGENTS.md, plan report.
10. Checks, then you test.

No new libraries (unless you choose the date picker in question 1).

## Files to change

- New: `src/features/scan/merchants.ts`, `src/features/orders/` (`money.ts`, `dates.ts`, `remote.ts`, `provider.tsx`, `local.ts`, `local.ios.ts`, `order-form-screen.tsx`), `src/app/log-order.tsx`.
- Changed: `src/app/(tabs)/home.tsx`, `src/features/home/totals.ts` (takes real spent amounts, total of all categories), `src/app/_layout.tsx` (provider, route), `src/app/add-or-change.tsx` ("Type it in"), `src/components/order-row.tsx` (tappable), `AGENTS.md`, this plan.
- Removed in step 3 (if you agree): `src/features/home/sample.ts` and the switch in `home.tsx`.
- Not changed: the database (no SQL), `.env`, design tokens, `app.json`.

## Verification

Agent runs after each step: `npx tsc --noEmit`, `npx expo lint`, iPhone bundle export. I can run unit-style checks on the plain functions (money parsing, dates, merchant matching, totals) with a throwaway script, and a headless-browser check of the form's validation with a fake session where the screen is reachable. I cannot test real saving without your session.

You test on the iPhone:
- **Step 1:** in Supabase Table Editor → `orders`, insert a row by hand (your `user_id` from `profiles`, merchant "Test", amount_pence 2460, category takeaway, ordered_at now). Open Home: "This month" shows £25, the ring and "left" move, the Takeaways bar fills, the order shows under Recent orders, and the first-day card is gone. Delete the row: back to the first-day card after reopening or returning to the app. Insert one for last month: it shows in Recent orders but not in the totals, and the first-day card stays. Insert 9000 pence takeaway with a £90 nudge: amber "Nudge reached".
- **Step 2:** plus → "Type it in". Pick "Uber Eats": Takeaways is pre-selected; change it and it stays changed. Type an unknown shop: Save is disabled until you choose a category. Amount `12.50` saves 1250 pence; `0`, empty and `abc` are refused. A future date is refused. "Yesterday" and a typed date save the right day. Save: you land on Home and the numbers and the list update at once. Save the same shop, amount and day again: "Looks like you already added this. Add it again?". Aeroplane mode, Save: "We couldn't save that" and the form keeps what you typed. Save an order in a category you did not set up: the note shows, the total counts it, the ring does not. Table Editor shows `source = manual`.
- **Step 3:** tap an order: the form opens filled in; change the amount and Save: Home updates. Delete asks "Are you sure?"; Cancel keeps it; Delete removes it and Home updates. The sample switch is gone, "Try onboarding (development only)" remains.

## AGENTS.md updates

- Replace the old "Dashboard" and "Log an order by typing" wording with what is built: Home (not dashboard), the form fields and rules above, "nudge" instead of "limit" on Home and Settings, the form never creating `other`, duplicate check, edit and delete.
- Home numbers come from `month_totals()` and a latest-10 query through `OrdersProvider`; "This month" counts all categories, the ring and bars only set-up categories.
- The phone copy `steadyon-month` (amounts, categories and month only), refreshed after every load and change; the shield text is built from it in the shield plan.
- Folder layout: `features/orders/`, `features/scan/merchants.ts`, `log-order.tsx` as a page.

---

## Report (filled in after building)

### Step 1 (16 December 2026): Home reads real numbers
- What changed: new `features/scan/merchants.ts`, `features/orders/` (`dates.ts`, `types.ts`, `remote.ts`, `provider.tsx`, `local.ts`, `local.ios.ts`), `OrdersProvider` in `_layout.tsx`, `monthTotals` takes real spent amounts (total counts every category; ring, left and bars only set-up categories), Home shows real totals, recent orders, first-day card only with no orders this month, and a "We couldn't load your orders" state with Try again. The sample switch still works.
- What was checked: `tsc`, lint, iPhone bundle export; a throwaway script on the plain functions (merchant matching, UK dates, totals): all as expected. A fake session cannot reach Home, so no browser check of Home.
- Not checked: Home with real data (you test with a hand-made row), the App Group copy `steadyon-month`, reload on coming back to the app.

### Step 2 (16 December 2026): Type it in, and save
- What changed: `features/orders/order-form-screen.tsx` and route `log-order` (a page, like the edit pages), `money.ts` (amount to whole pence without floats), `dates.ts` (typed UK date, order time for a chosen day), `remote.ts` (`insertOrder`, `hasDuplicateOrder`), `provider.tsx` (`addOrder` saves then reloads totals and the list and refreshes the phone copy; `hasDuplicate`), the pop-up's "Type it in" opens the page.
- What was checked: `tsc`, lint, iPhone bundle export; a throwaway script on money parsing (12.50, 12.5, .5, 19.99, too high, zero, junk), typed dates (day first, 31 Feb, month 13, 2-digit year) and the stored time: all as expected. A fake session cannot reach the form, so no browser check of the form.
- Not checked: saving, the duplicate question, the failure message and the category rules on a real account (you test).

### Step 3 (16 December 2026): Edit, delete, clean up
- What changed: tapping a recent order opens `log-order?id=…` (the same page, "Edit order", "Save changes", **Delete order** with "Are you sure?"); `updateOrder` / `deleteOrder` in the provider reload and refresh the phone copy; the original time is kept if the day is not changed; the duplicate question is asked for new orders only; the sample switch and `features/home/sample.ts` are removed (the development-only "Try onboarding" button stays); `TextLink` gained a `danger` look; `OrderRow` is tappable; AGENTS.md updated.
- What was checked: `tsc`, lint, iPhone bundle export; a throwaway script on amount-to-text and date-to-text round trips: all as expected.
- Tested by you on the iPhone (16 December 2026): edit, change category, cancel delete, real delete, first-day card returns, sample switch gone.

## Report (final)

- What changed: Home reads real totals and the latest orders (`OrdersProvider`, `month_totals()`); "Type it in" saves orders; recent orders can be edited and deleted; the phone copy `steadyon-month` is kept in step; the sample switch is gone; `features/scan/merchants.ts` exists for the screenshot plan; AGENTS.md updated.
- What was checked: after each step `tsc`, lint, iPhone bundle export, and throwaway scripts on the plain functions (merchant matching, UK dates, totals, money, typed dates). You tested steps 1, 2 and 3 on the iPhone.
- What was not checked: failure messages with no connection; the App Group copy `steadyon-month` was never read back on a device; the reload when the app returns to the front after a month change.
- Differences from the plan: none.
