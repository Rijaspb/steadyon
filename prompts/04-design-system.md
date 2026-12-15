# 04 — Design system

## Goal

Every screen is built from one set of fonts, colours, spacing, radii and shared components that match `design-reference.png`.

## Decisions

Proposed, waiting for approval:

- **Where tokens live:** CSS, as the `expo-design-system` skill says for Tailwind projects. `src/theme/colors.css` (colours) and `src/theme/tokens.css` (type, spacing, radii, shadows), both imported by `src/global.css`. No hex values anywhere else.
- **Base size:** set `:root { font-size: 16px; }`. NativeWind uses 14 on iPhone by default, which would shrink all spacing.
- **Font:** Figtree 400, 500, 700 and 800, from the new package `@expo-google-fonts/figtree`, loaded with `useFonts` from `expo-font`. Works in Expo Go and the web preview; no change to `app.json`.
- **Icons:** `expo-symbols` (already installed): SF Symbols on iPhone, Material Symbols on web.
- **Light mode only.** The reference has no dark design. Set `"userInterfaceStyle": "light"` in `app.json` and remove the old dark colours. This changes the light-and-dark rule in `AGENTS.md`.

### Colours

| Token | Value | Source |
|---|---|---|
| primary (Primary Sky) | `#3DB9F2` | labelled |
| secondary (Steady Blue) | `#0C84C7` | labelled |
| text | `#0B0B1A` | labelled |
| text-muted | `#6B7280` | labelled |
| surface | `#FFFFFF` | labelled |
| background | `#F4F5F7` | labelled |
| border | `#E5E7EB` | labelled |
| glass | white at 60% | labelled |
| tonal | `#E2F4FD` | sampled |
| on-track | `#D6EEFC` | sampled |
| success / success-bg | `#1E8E55` / `#E3F5EA` | sampled |
| danger / danger-bg | `#C9372C` / `#FDE7E7` | sampled |
| danger-border | `#E5583E` | sampled |
| warning-bg | `#FDF0D8` | sampled |
| over-bg | `#FDE4DF` | sampled |

### Type (from the reference)

| Style | Weight | Size / line height |
|---|---|---|
| display | 800 | 44 / 44 |
| heading | 700 | 28 / 34 |
| body | 400 | 16 / 24 |
| caption | 500 | 14 / 20 |
| button | 700 | 17 / 22 |

### Spacing, radii, heights (estimated from the image)

- Spacing: 4, 8, 12, 16, 24, 32. Screen edge padding 16.
- Radii: inputs and alerts 14, cards 20, buttons, chips and badges fully round.
- Heights: button 56, input 52, chip 48, icon button 56.

## Out of scope

- Real screens and data.
- Spend card (needs a gradient) and glass tab bar (needs the tab navigation). Both are built with their screens.

## Steps

1. Install `@expo-google-fonts/figtree` with `npx expo install`.
2. Write the two theme files and update `src/global.css`.
3. Load the fonts in `src/app/_layout.tsx`.
4. Build in `src/components/`: Text, Icon, Button, IconButton, TextField, Chip, Card, Badge, Alert, SegmentedControl, Toggle, Stepper, ListRow.
5. Turn `src/app/index.tsx` into a temporary preview of every component, to compare with the reference.
6. Set light mode in `app.json`.

## Verification

- `npx tsc --noEmit`, `npx expo-doctor`, iOS and web exports.
- Search for hex values outside `src/theme/`.
- Compare the web preview with the reference.
- User checks on the iPhone: font, sizes and spacing against the reference.

## AGENTS.md updates

- Light mode only for v1.
- Font is Figtree; shared components live in `src/components/`.

---

## Report (filled in after building)

- What changed: `src/theme/` (`colors.css`, `tokens.css`, `fonts.ts`, `shape.ts`, `tones.ts`, `tone.tsx`, `tone.web.tsx`), `src/global.css`, `src/components/` (15 components), `src/app/_layout.tsx`, `src/app/index.tsx` (temporary preview), `app.json` (light mode), `package.json` and lock file (Figtree), `AGENTS.md`.
- What was checked: `npx tsc --noEmit` passes. `npx expo-doctor` passes 20/20. iOS export builds; token values were read from the iOS and web bundles. No colour values outside `src/theme/`. The web preview was screenshotted and compared with the reference.
- What was not checked / user must test: everything on the iPhone, especially icons and their colours, the switch colour, fonts, and text field alignment. Pressing, focus and toggling were not exercised. `npx expo lint` was not run (ESLint is not set up).
- Differences from the plan: added `NudgeCard` and `ProgressBar`; added `title`, `label` and `tag` text styles and a 52-point input step. Fixed a crash found in the preview (a component named `Symbol` hid the built-in).
- Fix after iPhone testing: line heights were in px, which NativeWind multiplies by the font size on iPhone (body came out 384 instead of 24). They are now ratios in `tokens.css`; same sizes. Checked by running the library's line-height function on values from the built iOS bundle. The web preview did not show the fault.
