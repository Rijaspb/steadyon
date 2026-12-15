# 07 — Onboarding step 1: "Which apps tempt you?"

## Goal

A newly registered user lands on the "Which apps tempt you?" screen from the design. A user who was already registered lands on the dashboard.

## Decisions

- **New or returning (user's choice: from auth):** Supabase records when the account was created and when it last signed in. If the two are within 60 seconds, this sign-in created the account: show onboarding. Otherwise show the dashboard. No tables needed.
  - Known limit: someone who quits onboarding, signs out and signs in again goes to the dashboard. We can tighten this once the monthly limit step saves to the database.
- **Design:** match the image. 24 side padding, `hero` headline, pinned "Choose apps" button, scrolls on small iPhones.
- **Back arrow:** not shown on this first step (there is nothing to go back to). No sign out here (user's choice).
- **"Choose apps":** screen only for now. Goes to a placeholder for step 2. Apple's app picker gets its own plan.
- **Step 2 placeholder:** back arrow, dashes (2 of 5) and a temporary "Sign out".
- **Dashboard placeholder:** a heading and a temporary "Sign out", until you send the design.
- **Theme:** one new value, `--radius-panel: 28px`, for the pale blue panel (nothing existing is that round).
- **Icons:** SF Symbols (bag, cart, cup, mug, lock). Close to the design, not identical.
- **No new packages.**

## Out of scope

Apple's app picker, the other onboarding questions, saving anything, the real dashboard, paywall.

## Steps

1. New branch `feat/onboarding-apps` from `feat/auth`.
2. `src/features/auth/is-new-user.ts`: the 60 second rule.
3. `src/app/_layout.tsx` and `index.tsx`: signed-out → welcome; new → onboarding; returning → dashboard.
4. `src/components/`: `step-header.tsx` (back arrow and dashes), a 44 size for `IconButton`, new icon names.
5. `src/app/(onboarding)/apps.tsx`: the screen from the design.
6. `src/app/(onboarding)/spend.tsx` and `src/app/dashboard.tsx`: placeholders.

## Verification

- Agent: `npx tsc --noEmit`, `npx expo lint`, and a hidden browser run with fake sessions (new user, returning user, sign out), with a screenshot compared to the design.
- You, on the iPhone: the layout; your existing account should reach the dashboard. To see onboarding, delete your user in Supabase > Authentication > Users, then sign in again.

## AGENTS.md updates

- New users go to onboarding, returning users to the dashboard (60 second rule).
- Onboarding screens use 24 side padding.

---

## Report (filled in after building, 15 December 2026)

- What changed: `(onboarding)/apps.tsx` (the designed screen), `(onboarding)/spend.tsx` and `dashboard.tsx` (placeholders), `_layout.tsx` and `index.tsx` (routing), `features/auth/is-new-user.ts` and `sign-out-button.tsx`, `components/step-header.tsx`, `icon-button.tsx`, `icon.tsx`, `tokens.css` (`--radius-panel`), `AGENTS.md`.
- What was checked: `tsc` and lint pass. In a hidden browser with fake sessions: new user, "Choose apps", back, returning user, reopen and sign out all landed on the right screen. The new screen was compared with the design.
- What was not checked / user must test: nothing on an iPhone, so SF Symbols, tile shadows, tilts and small-screen scrolling are unseen. No real new Google account was tried, so the 60 second rule is only tested with made-up times.
- Differences from the plan: none.
