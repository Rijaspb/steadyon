# 13 — Paywall screen (UI only)

## Goal

The last onboarding page, after "How the nudge works", looks like the design image: "You're all set", a summary of what the user set up, "7 days free", two plan cards, "Start free trial", and the small links. Nothing is bought yet.

## Decisions

- **No app names.** Apple never tells us which apps were picked, and "Private by design" promises that. The summary box shows the categories the user ticked (Takeaways, Shopping, Games & in-app), each with its saved "nudge at £X", read through `features/spending/store.ts` (`loadSpending()`). A small first line says "N apps picked" (from `features/apps/picked-count.ts`; "No apps picked yet" if none).
- Link under the box: "Change your apps any time" → "Coming soon".
- Trial end date: today + 7 days, UK format (`22 Dec 2026`, `Intl.DateTimeFormat('en-GB')`).
- Plans: Yearly (default, "Save 48%", £24.99 a year, "About £2.08 a month") and Monthly (£3.99 a month). Tapping a card selects it. The line under the button follows the plan.
- Everything that does something real (Start free trial, Restore purchases, Sign out?, Delete my account, Terms, Privacy policy, change-apps link) shows a "Coming soon" alert. **Open question 2 below.**
- Prices, the trial length and the "save" wording live in one file: `src/features/paywall/offer.ts`. **Later these must come from the App Store through RevenueCat (localised price strings), not typed text.** The file is a stand-in.
- Layout follows the image and existing components (Figtree, light only, `colors.css`, existing tokens only; no new colour or token).
- Accessible: plan cards are radio buttons with labels, every link and button has an accessibility label.

### Answers given
1. No dashes, back arrow only. 2. Sign out really signs out; everything else "Coming soon", including Delete my account. 3. Back goes to the nudge page. Dashboard keeps its temporary Sign out.

### (old) Open questions (please answer before I build)

1. **Dashes.** You wrote "progress dashes must match the other onboarding pages", but the image shows only a back arrow and earlier you said the paywall has no dash. I suggest: **no dashes, back arrow only** (as in the image). The nudge page stays 6 of 6. OK?
2. **Sign out.** It works already, so I suggest it really signs out (it is temporary-safe and lets you test), while everything else shows "Coming soon". Or should it also be "Coming soon"? Your rule says all of them; I will follow your rule unless you say otherwise.
3. **Back arrow** goes back to the nudge page. OK?

## Out of scope

RevenueCat, App Store Connect, Supabase, the home screen, real purchase / restore / delete-account code, Terms and Privacy policy pages.

## Steps

1. Add `src/features/paywall/offer.ts`: trial days, plan list (id, name, price text, extra line, tag), `trialEndDate(today)`, and the "then …" line per plan.
2. Add components: `PlanCard` (radio card, selected state, optional tag) and `SummaryBox` (the grey panel). Add small `TextLink` (text-only pressable) if no existing component fits.
3. Replace the placeholder `src/app/paywall.tsx` with the real screen using mock-free real data (saved spending, picked count), plan state (yearly default), and "Coming soon" alerts. Scrollable on small phones, button and links reachable.
4. Check empty, loading and error cases: no spending saved (box says "Nothing set up yet" and still lets the screen work), spending still loading.
5. Run `npx tsc --noEmit`, `npx expo lint`, iPhone bundle export, and a browser flow (cards, plan line switching, alerts).
6. Update plan report and AGENTS.md.

## Files to change

- New: `src/features/paywall/offer.ts`, `src/components/plan-card.tsx`, `src/components/summary-box.tsx` (and `text-link.tsx` if needed).
- Changed: `src/app/paywall.tsx`, `AGENTS.md`, this plan.
- Not changed: design tokens, `colors.css`, `app.json`, database.

## Verification

- Agent runs: `npx tsc --noEmit`, `npx expo lint`, iPhone bundle export, browser flow.
- You test on the iPhone: finish onboarding with 1, 2 and 3 chips and check the box shows exactly those categories with your "nudge at" numbers; "N apps picked" matches what you picked; trial date is 7 days from today; Yearly is selected first; tapping Monthly switches the card and the line under the button; every button and link shows "Coming soon"; back arrow returns to the nudge page; small iPhones can scroll to the links.

## AGENTS.md updates

- Paywall layout: summary shows ticked categories with "nudge at" (never app names), "N apps picked", trial end date, Yearly default with Save 48%.
- Prices and trial length live in `features/paywall/offer.ts` for now; later they must come from RevenueCat/App Store.
- UI-only until the RevenueCat plan: all actions show "Coming soon".

---

## Report (filled in after building)

- What changed: new `src/features/paywall/offer.ts`, `src/components/plan-card.tsx`, `summary-box.tsx`, `text-link.tsx`; `src/app/paywall.tsx` rebuilt; `AGENTS.md`.
- What was checked: `npx tsc --noEmit`, `npx expo lint`, iPhone bundle export pass.
- What was not checked / user must test: the screen in a browser flow and on the iPhone (see Verification). Spacing vs the image is by eye only.
- Differences from the plan: no dashes, back arrow only, Sign out really signs out, as answered. "7 days free" uses the heading size (44px display looked too big next to the image).
