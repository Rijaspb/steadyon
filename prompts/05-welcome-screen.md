# 05 — Welcome screen

## Goal

On opening the app, the user sees the welcome screen from the design: a full-bleed delivery photo, the "steady on" logo, a notification pill, a curved white sheet with a 3-step page indicator, headline and subtext, and "Continue with Apple" / "Continue with Google" buttons with Terms and Privacy underneath. They can swipe through 3 slides. Tapping either button takes them into onboarding (mock sign-in for now).

## Decisions

Answers from the user:

- **3 swipeable slides.** Copy for slides 2 and 3 is drafted below for review. The buttons, Terms and Privacy stay fixed below the slides.
- **Mock sign-in.** Both buttons go straight to a placeholder first onboarding screen. Real Supabase Apple/Google sign-in gets its own plan.
- **Two new text tokens and 24 edge padding on this screen** (see "Token changes").
- **Unsplash photos downloaded into the app**, not loaded from the web.

### Slides

| # | Photo | Pill | Headline | Subtext |
|---|---|---|---|---|
| 1 | Pizza in an open box | Steady on. £86 this month. | Stop the spend before you tap order. | See what you've spent this month, right when you're tempted to order. |
| 2 | Delivery rider on a scooter at night, London | Steady on. Still ordering? | A nudge, never a block. | Open a takeaway app and we'll show your month so far. You still decide. |
| 3 | Courier on a bike with a delivery backpack | Order saved. £18.50 | Log an order in seconds. | Type it in or add it from a screenshot. Your screenshots never leave your phone. |

Copy is British English, calm, no shaming. Pill icon: bell on slides 1 and 2, check on slide 3.

### Photos (Unsplash Licence, free; checked that the official download works, which it does not for paid Unsplash+ photos)

| Slide | Unsplash ID | Photographer | Saved as |
|---|---|---|---|
| 1 | `ZEarkMhfo3U` | Maria Labanda | `assets/images/welcome/pizza.jpg` |
| 2 | `clYlmCaQbzY` | Rowan Freeman | `assets/images/welcome/scooter.jpg` |
| 3 | `fNR4lQ8U-rU` | Stepan | `assets/images/welcome/bike.jpg` |

- Downloaded once with Unsplash's download link, 1200px wide, JPEG quality about 80 (roughly 150–300 KB each). No AI-generated images.
- None shows a delivery company's logo. (A Wolt-branded photo was rejected for that reason.)
- Credit is not required by the licence, but I'll list it in a comment next to the image list.
- The logo is dark on light photos and white on dark photos (slide 2), so it stays readable. Each slide sets this.

### Layout (design is 390pt wide, drawn at 2x)

- Photo fills the top about 60% of the screen, `contentFit="cover"` (expo-image, already installed).
- Logo: top-left, below the safe area, 24 from the edge.
- Pill: dark see-through (`bg-text/60`, a thin `border-surface/30` line), bell icon and bold caption in white, fully round, sitting just above the sheet. Uses existing colours with opacity, so no new colour.
- Curved sheet: a very wide white oval, tilted slightly, so its top edge is higher on the left and lower on the right as in the design. Plain `View`s, no new package.
- Page indicator: 3 dashes, 32 × 4, gap 8; active `bg-primary`, others `bg-border`.
- Headline (new `hero` style), subtext (`body`, `text-muted`).
- Buttons: existing `Button` `dark` ("Continue with Apple") and `secondary` ("Continue with Google"), gap 3. Terms and Privacy: `caption`, `text-muted`, centred, gap 8.
- Slides scroll in a horizontal paged `ScrollView`; the indicator updates when a swipe settles, and tapping a dash scrolls to that slide.

### Token changes (approved in principle; exact values here)

In `src/theme/tokens.css`:

- `--text-hero: 32px;` line height `1.125` (36pt), Figtree 800. For big screen headlines.
- `--text-logo: 30px;` line height `1.2` (36pt), Figtree 800, `tracking-tight`. For the wordmark.

In `src/components/text.tsx`: add `hero` and `logo` variants.
Spacing: `px-6` (24) on this screen only. AGENTS.md updated to say welcome/full-bleed screens use 24.

### Routes

- `src/app/(auth)/welcome.tsx` — the welcome screen (no header).
- `src/app/(onboarding)/apps.tsx` — placeholder: "Which apps tempt you?" with a note that the picker comes later. Has a back button for now so testing is easy.
- `src/app/index.tsx` — redirects to `/welcome`.
- The design-system preview now in `index.tsx` moves to `src/app/design-system.tsx` so it stays reachable during development.
- Non-screen code (slide data) goes in `src/features/auth/welcome-slides.ts`.

## Out of scope

- Real Apple/Google sign-in, Supabase, RevenueCat logIn, and remembering a signed-in user.
- The real onboarding screens.
- Terms and Privacy pages: no URLs exist yet. The links are shown but do nothing until you give the URLs. **Please send them if you have them.**
- Auto-advancing slides and animations beyond the native swipe.

## Steps

1. Check the Expo SDK 58 docs for `Redirect`, Stack screen options and `expo-image` `Image`.
2. Download and resize the 3 photos into `assets/images/welcome/`.
3. Add the `hero` and `logo` tokens and Text variants.
4. Write `welcome-slides.ts` (copy, photo, pill, logo tone).
5. Build `(auth)/welcome.tsx` with the slides, curved sheet, indicator and buttons.
6. Add the `(onboarding)/apps.tsx` placeholder and wire both buttons to it.
7. Make `index.tsx` redirect; move the preview to `design-system.tsx`.
8. Compare the web preview screenshot with the design and adjust.

## Verification

- `npx tsc --noEmit`; `npx expo lint` (if ESLint is still not set up, I'll say so instead of claiming it passed).
- iOS export builds (`npx expo export -p ios`).
- No colour values outside `src/theme/`; no arbitrary spacing values.
- Web preview screenshot compared with the design.
- **You test on the iPhone:** photo cropping on your screen size, logo readable on each slide, swipe and indicator, the curve and pill position, and both buttons opening the onboarding placeholder. Works in Expo Go (nothing native added).

## AGENTS.md updates

- Full-bleed screens (welcome) use 24 edge padding; other screens keep 16.
- Text has `hero` (32) and `logo` (30) styles.
- Welcome photos are from Unsplash (free licence), bundled in `assets/images/welcome/`.

---

## Report (filled in after building)

User approval: slide copy approved (may change later). Terms and Privacy stay as placeholder links until the pages exist.

- What changed:
  - `src/app/(auth)/welcome.tsx` (new): 3 swipeable slides, curved sheet, pill, dashes, Apple/Google buttons, Terms/Privacy placeholders.
  - `src/features/auth/welcome-slides.ts` (new): slide copy, photos, logo colour per slide.
  - `src/app/(onboarding)/apps.tsx` (new): placeholder first onboarding step.
  - `src/app/index.tsx`: now redirects to `/welcome`. The old preview moved to `src/app/design-system.tsx`.
  - `src/theme/tokens.css` + `src/components/text.tsx`: `hero` and `logo` text styles.
  - `assets/images/welcome/`: `pizza.jpg`, `scooter.jpg`, `doorstep.jpg` (250–360 KB each).
  - `AGENTS.md`: padding, text styles and photo rules.
- What was checked:
  - `npx tsc --noEmit` passes. Route types were regenerated with Expo's own generator, without starting the dev server.
  - `npx expo export -p ios` and `-p web` both build.
  - Web build screenshotted at 390 × 844 (all 3 slides) and compared with the design.
  - In the web build: `/` opens `/welcome`. Both buttons open `/apps`. The dashes follow the slide (checked on slides 2 and 3).
  - No colour values outside `src/theme/`; no new arbitrary values; no console logging.
  - Each photo's free Unsplash download works (paid Unsplash+ photos refuse it), and each was checked by eye for logos.
- What was not checked / user must test on the iPhone (Expo Go is fine; nothing native was added):
  - Swiping, the snap, and that the dashes follow on a real swipe. On web, the swipe was simulated.
  - Photo crops on your screen size, the logo readable on each slide, and the status bar going white on slides 2 and 3.
  - Tight letter spacing on the headline and logo. It's in em units; it worked on web, but not on iPhone yet.
  - Layout on a small iPhone (SE). The photo shrinks first, but the text could get close to the buttons.
  - `npx expo lint` was not run: ESLint is not set up, and adding it means a new dependency.
- Differences from the plan:
  - `hero` is 34/40 with tight letter spacing, not 32/36, to match the design's size more closely. The headline still breaks after "before" rather than after "spend", as in the design. Forcing that break could overflow on smaller phones.
  - Slide 3 photo changed. The planned bike photo showed a Glovo logo at full size. It's now a doorstep handover (`Ym1qmOgxoyg`, JESHOOTS.COM), with a white logo.
  - The slide tracking uses `onScroll`, because `onMomentumScrollEnd` doesn't fire on web.
  - The photo area now ends just below the curve, so less of each photo is hidden.

## Later changes (15 December 2026)

- Slide order is now `doorstep.jpg`, `scooter.jpg`, `parcel.jpg` (Unsplash `Kd27X69pYyo`, Vitaly Gariev, cropped around the people). `pizza.jpg` was removed.
- The "steady on" logo is 36px (was 30px), still Figtree ExtraBold. A different font and a blue background were tried and removed.
- ESLint was set up by the first run of `npx expo lint` (`eslint`, `eslint-config-expo`, `eslint.config.js`).
- Still to check on the iPhone: logo size and weight, and the slide 3 crop.
