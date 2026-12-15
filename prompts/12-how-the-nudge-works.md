# 12 — How the nudge works

UI only. No paywall, no home screen, no Supabase, no real shield code.

## Goal

1. The "How the nudge works" page, built from your drawing: "We tap you on the shoulder", an example of the pop-up, two small notes, and Continue.
2. The example uses the user's own categories and amounts when they exist.
3. Continue goes to a placeholder page where the paywall will be. **Sign out moves there** from the old placeholder, so you can still leave while we build.

## Git check

`git status` is clean and the branch matches GitHub. Everything up to "Add what you spend in seconds" is committed (`5ccd92f`).

## Questions for you (please answer before I build)

1. **"How we count it" doesn't exist yet.** You said this page goes after it, but there is no such page. Today the nudge page follows "Add what you spend in seconds" and is dash 6 of 6. **My suggestion:** build this page now in that place. When "How we count it" arrives, adding it is a one-line change to the step numbers (7 dashes). Or tell me to wait for that page first.
2. **The drawing has two rows ("Takeaways £90 of £90", "Shopping £40 of £60"). Apple's real shield cannot show rows.** It only has an icon, a title, one short line of text, two buttons and colours. Which do you want?
   - **A. Exactly the drawing**, with rows, marked "Example". Simple, but it promises something the real shield can't show.
   - **B. My suggestion:** the same layout, but the rows become the one short line the real shield allows, for example "£90 of £90 on takeaways, £40 of £60 on shopping." What people see here is then what they will see on their phone.
3. **Example numbers.** Nothing has been spent yet, because orders aren't built. I'd show the first ticked category at its nudge amount ("£90 of £90", since the shield appears once you reach it) and the others at about two thirds of theirs, rounded to £5 (minimum £1), like your drawing. OK?

## Decisions

**Layout, matched to your drawing, in our look** (Figtree, light only, `colors.css`, existing components):
- Title "We tap you on the shoulder" (hero). Line under it: "Once you reach your amount, this appears when you open one of your apps."
- A pale blue panel (`bg-tonal`, same as the order illustration) with a small "Example" label, holding a white card:
  - a blue rounded tile with a hand icon, white;
  - "Pause before Uber Eats" (see below);
  - "Your month so far";
  - the totals (rows or one line, per question 2);
  - a blue "Continue" button and a blue "Close app" text.
- The card is a picture, not controls: it is not tappable and VoiceOver reads it as one description.
- Under the panel, two small notes with icons: "It's a nudge, not a block. You can always continue." and "It stays on until the end of the month."
- Continue (arrow) at the bottom, full width. No second link.
- Dashes: this is the last onboarding page, 6 of 6 with the current pages.

**The example's data**
- Categories and amounts: what is ticked and typed on "Add your spending" (kept in memory), or saved on the phone if the app was reopened. None at all: the drawing's numbers (Takeaways £90 of £90, Shopping £40 of £60).
- The app name is an example by the first ticked category (takeaways: Uber Eats, shopping: Amazon, games: PUBG), because Apple never tells us which apps were picked.

**What the real shield can show (written down so the example doesn't promise more)**
- Icon, title, one short line, a primary and a secondary button, and colours. No rows, no custom font (it uses Apple's), no list.
- The real line may need to be shorter than the example. We will check on the iPhone later when the shield is built.

**Placeholder page:** `paywall.tsx` with a title "Paywall coming next" and the Sign out button. Not counted in the dashes. The paywall plan will add Restore purchases and Delete my account (AGENTS.md rule).

## Out of scope

The paywall, the home screen, Supabase, the real shield code, "How we count it", logging orders.

## Steps

1. Re-read what Apple's shield allows and what the library can set (icon, title, subtitle, button labels, colours), so the example wording is honest.
2. `features/spending/preview.ts`: a small pure function that turns the ticked categories and amounts into the example lines (and the drawing's numbers when there are none).
3. Components: `shield-preview.tsx` (the example card), `note.tsx` (icon plus a muted line; the two existing "lock" notes switch to it), and icons for the hand and the friendly note.
4. Replace the `nudge.tsx` placeholder with the real page.
5. Add the `paywall.tsx` placeholder with Sign out; Continue goes there; register both in `_layout.tsx`.
6. AGENTS.md updates (below), then `tsc`, lint, an iPhone bundle, and a browser run of the whole flow.

No new libraries.

## Files

- New: `src/components/shield-preview.tsx`, `src/components/note.tsx`, `src/features/spending/preview.ts`, `src/app/paywall.tsx`.
- Changed: `src/app/(onboarding)/nudge.tsx`, `src/app/_layout.tsx`, `src/components/icon.tsx`, `src/app/(onboarding)/apps.tsx` and `add-order.tsx` (use `Note`), `AGENTS.md`.
- `steps.ts` only changes if "How we count it" is added first.

## Verification

- Agent: `tsc`, lint, an iPhone bundle, and a browser run: spending page with all three chips, with one chip, and with none → the page shows the right categories and amounts each time, and the drawing's numbers when none. Continue reaches the placeholder and Sign out works there.
- You, on the iPhone dev build (`npx expo start --dev-client`), starting from "Try onboarding":
  - Type different amounts and categories on "Add your spending", then check the example matches them.
  - Untick a category on that page and come back to the example.
  - Skip the spending page's categories (go back): the drawing's numbers appear.
  - Check the layout against your drawing: the example doesn't scroll away awkwardly on a small screen, and both notes and Continue are visible.
  - Continue goes to the placeholder, and Sign out returns to the welcome page.
- I can't check what the real shield looks like; that comes with the shield plan.

## AGENTS.md updates

- The onboarding list: "How the nudge works" is an example of the shield with the user's real categories and amounts, ending at the paywall.
- Note: the real shield only allows an icon, a title, one short line, two buttons and colours, so the in-app example must stay within that.
- The paywall page is the first page after onboarding (placeholder for now; it must always show Sign out, Restore purchases and Delete my account).

---

## Report (filled in after building)

- What changed:
- What was checked:
- What was not checked / user must test:
- Differences from the plan:


## Decisions
- "How we count it" is the add-an-order page; the nudge page follows it and is dash 6 of 6. The paywall has no dash.
- Option B: the example shows one short line (e.g. "£90 of £90 on takeaways, £40 of £60 on shopping.") because Apple's real shield only allows an icon, a title, one short line, two buttons and colours.
- Example numbers: first ticked category at its nudge amount, others about two thirds (nearest £5, min £1); drawing numbers if nothing is ticked.
- Sign out moved to the paywall placeholder.

## Report
- Changed: `src/app/(onboarding)/nudge.tsx`, new `src/app/paywall.tsx`, `src/components/shield-preview.tsx`, `src/components/note.tsx` (now also used on the apps and add-order pages), `src/features/spending/preview.ts`, icons `hand` and `thumbsUp`, `_layout.tsx`, `AGENTS.md`.
- Checked: `npx tsc --noEmit`, `npx expo lint`, iPhone JS bundle export all pass.
- Not checked: the page in a browser flow or on the iPhone (open it with all three chips, one chip, and the app restarted; check Continue reaches the paywall placeholder and Sign out works). The real shield may need shorter text.
