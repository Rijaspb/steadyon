# 10 — Categories, one picker each, and "Add your spending"

**Changed after testing (15 December 2026).** You asked to go back to the last commit and keep only the "Add your spending" page, then decided the categories come from the user, not from the picker. So:

- The category tiles, per-category pickers and per-category dashes were undone. They are saved in `git stash` ("categories flow and spending page") and are **not** coming back: one picker stays.
- "Add your spending" shows the number of apps picked ("N apps picked", or "No apps picked yet"), then asks "What do you spend on?" with three chips (Takeaways, Shopping, Games & in-app; at least one). Each ticked chip gets a card, in that order, with "Usually spend a month" and "Nudge me at" (75% suggestion), the soft note and the monthly total. Unticking removes the card and keeps its numbers in memory.
- Saved per ticked category as `{ usualPounds, nudgeAtPounds }`; the app count is no longer saved per category.
- Dashes: one per page (apps, pick apps, add your spending, how the nudge works), four in all.

The rest of this file is the original plan, kept for the record.

## Goal

1. "Which apps tempt you?" lets you tick categories: Takeaways, Shopping, Games & in-app.
2. You get one Apple-picker page for each ticked category, in that order.
3. "Add your spending" has one card per category that has apps: what you usually spend, and when to nudge you. It shows a monthly total.
4. Everything is saved on the phone, behind one small module, ready for the shield and for Supabase later.

Example: tick all three, pick Uber Eats and Just Eat, then Amazon, then PUBG. The spending page shows Takeaways (2 apps), Shopping (1 app) and Games & in-app (1 app).

## Questions for you (please answer before I build)

1. **Socials.** You wrote three categories, then "4th is socials". Which do you want?
   - **Three** (my suggestion): you earlier said you didn't want socials. The current page has four tiles in a 2×2 grid, so I would resize it to fit three.
   - **Four**: the same as the others (`socials`, a chat icon, "Pick your social apps"). The 2×2 grid stays. One more step if ticked.
2. **What about "Rough monthly spend" and "Monthly limit"?** AGENTS.md lists them as two onboarding steps. "Usually spend" and "Nudge me at" replace both. I'd remove them from AGENTS.md, and the placeholder `spend.tsx` goes. The dashboard's progress bar would use the total of "Nudge me at" as the limit (decided in plan 09, not now). OK?
3. **Step dashes.** I'd count every real step: "Which apps", one per ticked category, "Add your spending", and "How the nudge works" (not built yet, but it is in AGENTS.md). Three categories ticked gives 6 dashes; one gives 4. If you'd rather stop counting at "Add your spending", say so.

## Decisions

**Step 1: Which apps tempt you?**
- The decorative tiles become real tickable tiles (same look, the icons you have: bag, cart, controller). At least one must be ticked for Continue.
- Games & in-app uses a new game controller icon (`gamecontroller` on iPhone) in `icon.tsx`.

**Step 2: one picker page per ticked category**
- One page, `(onboarding)/pick-apps.tsx`, opened with the category (`?category=takeaway`). Same design as now. Order: takeaway, shopping, games.
- Titles: "Pick your takeaway apps", "Pick your shopping apps", "Pick your games". Hint: "Open a category and tick the apps you spend money in."
- Saved under `steadyon-takeaway`, `steadyon-shopping`, `steadyon-games` in the App Group. The old `steadyon-apps` name goes away; it was never run on a phone, so there is nothing to move.
- If a whole Apple category is ticked, a small note: "Tip: tick single apps, not whole categories". It doesn't block.
- **Continue needs at least one app ticked.** Under it, a text button **"Skip this one"**: no apps for that category, so it gets no card on the spending page.
- Going back and unticking a category in step 1 clears that category's saved choice, so stale picks never show up.
- Expo Go and the browser keep the sample list, filtered to that category (takeaway: the eight takeaway shops; shopping: ASOS, Amazon; games: a few made-up game names, marked as samples).
- Step 1 remembers what is ticked in a small `src/features/onboarding/` module (in memory, so quitting the app mid-way starts again at step 1).

**Step 3: Add your spending**
- Matches your design image: title "Add your spending", hint "A rough guess is fine. We nudge you once you reach your amount.", grey rounded cards, each with a squircle tile, a name and a subtitle, then two white pill fields side by side, the blue "£195 a month in total" line, and the Continue button.
- **One difference from the image:** it shows one card per app (Uber Eats, McDonald's) and "Games · Category". You asked for one card per category, so each card has the category's icon in the tile (food, bag, controller), the category name, and "N apps" (from the saved choice) where the image says "App".
- Fields: "Usually spend a month" (£) and "Nudge me at" (£, bell icon). Whole pounds, number keyboard, digits only.
- When "Usually spend" is typed and "Nudge me at" hasn't been touched, "Nudge me at" fills with 75% rounded to the nearest £5 (minimum £1), and follows "Usually spend" until you edit it yourself.
- The "£" in the fields and the bell before it are part of the field. `TextField` gets a small `prefix` option for the "£"; the bell uses its existing icon option.
- Both must be above £0. "Nudge me at" higher than "Usually spend" shows a soft note and doesn't block.
- "£X a month in total" is the sum of "Usually spend". Continue is enabled when every card is valid.
- The page scrolls and avoids the keyboard.
- If no category has any apps (you skipped them all), this page is skipped.

**Step 4: saving**
- `src/features/spending/` is the only code that knows where it's stored. Screens call `saveSpending` and `loadSpending`.
- iPhone: the library's `userDefaultsSet` and `userDefaultsGet`, which use our App Group, so the shield can read them later. Browser: in memory.
- Shape: `{ takeaway: { usualPounds, nudgeAtPounds, appCount }, shopping: {…}, games: {…} }`, only for categories with apps.
- The library is loaded in one small file shared by the picker and this module, so Expo Go never crashes.

**Categories in code:** `'takeaway'`, `'shopping'`, `'games'` (plus `'other'` for orders). One list, with names and icons, in `src/features/categories.ts`.

## Out of scope

Supabase and any SQL, shield logic, paywall, matching apps to shops, order logging, the dashboard, the "How the nudge works" page.

## Steps

1. Read the library's saved-value and selection code once more (how to clear a saved choice); add the shared loader and `categories.ts`; add the controller icon.
2. `features/onboarding` and `features/spending` (iPhone and browser versions).
3. Step 1 page: tickable tiles.
4. Picker page by category, with the tip, Skip and the right dashes.
5. "Add your spending" page, plus the `prefix` option on `TextField`.
6. Update AGENTS.md (below), remove the old `spend.tsx` placeholder.
7. Checks, then a hidden-browser run of the whole flow.

No new libraries.

## Verification

- Agent: `tsc`, lint, an iPhone bundle, and a browser run of the full flow: all three ticked, one ticked, none (Continue off), skip, back and untick, typed amounts, the 75% suggestion, the soft note, the total.
- You, on the iPhone dev build (`npx expo start --dev-client`), I'll give exact steps once built. In short:
  - Permission prompt, then Apple's list on each page, with the real "N apps selected".
  - The tip when you tick a whole category; Skip; back navigation keeping your ticks.
  - After killing and reopening the app, the choices are still there.
  - Keyboard over the fields on the spending page.
- I can't check on the phone: Apple's list, the permission, what is saved in the App Group.
- I will not commit until you have tested.

## AGENTS.md updates

- Categories are `takeaway`, `shopping`, `games` and `other`.
- The Supabase `orders.category` check and `month_totals()` text will need `'games'` when we connect Supabase. No SQL now; written as new SQL then, and you run it.
- Onboarding steps: which apps → one picker per category → add your spending → how the nudge works (replaces "Rough monthly spend" and "Monthly limit").
- The three selection names in the App Group, and the spending shape.

---

## Report (filled in after building)

Your answers: three categories only; "Usually spend" and "Nudge me at" replace the old spend and limit steps; the dashes count "How the nudge works" and not the paywall.

- What changed:
  - Step 1 `(onboarding)/apps.tsx`: three tickable tiles, Continue needs one.
  - `(onboarding)/pick-apps.tsx`: one page per ticked category (`?category=`), with the tip, "Skip this one" and the right dashes.
  - `(onboarding)/spending.tsx` (new) and `components/spend-card.tsx` (new): the spending page.
  - `(onboarding)/nudge.tsx` (new placeholder, "How the nudge works"); `spend.tsx` removed.
  - `features/categories.ts`, `features/onboarding/progress.ts`, `features/spending/` (store for iPhone and browser, amount helpers), `features/apps/` (shared library loader, per-category selection, sample apps).
  - `components/`: `Button` text variant, `TextField` (`prefix`, `bold`, `iconTone`), controller icon.
  - `AGENTS.md`: new onboarding list, categories, App Group names, the `'games'` note for Supabase.
- What was checked: `tsc`, lint, expo-doctor (20/20), an iPhone JavaScript bundle, and a headless browser run: all three categories end to end (2 apps, 1, 1), one category, none (Continue off), skip, skipping the only category (spending page skipped), going back and unticking, the 75% suggestion (£120→£90, £30→£25, £7→£5, £2→£1), the nudge following until edited, digits only, "£0" error, soft note, total £210, Continue off until valid, values kept when going back.
- What was not checked / user must test: Apple's list, the permission, the saved choices and spending in the App Group, "Clear a saved choice", the keyboard on iPhone. See the list in chat.
- Differences from the plan: the app count comes from the picker as you leave it (works in the browser too) instead of being read back later. Games sample apps are real names (PUBG, Roblox, Candy Crush, Clash Royale), development only. When you return to the spending page it also refills from what was saved.
- Not done on purpose: nothing is committed. Signing out does not yet clear the saved choices; that belongs with the shield plan.
