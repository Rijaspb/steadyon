# 03 — NativeWind v5 setup

## Goal

Screens and shared components can be styled with Tailwind class names, using the Steady On colours, in light and dark mode.

Source: https://www.nativewind.dev/v5/llms.txt and its installation page.

## Decisions

Proposed, waiting for approval:

- **Version:** the pair the guide names, `nativewind@5.0.0-rc.0` and `react-native-css@3.1.0-rc.0`, pinned exactly. It is a release candidate, not a stable release. npm also has `5.0.0-rc.2`, which the guide does not cover.
- **Colours:** `src/theme/colors.css` is the only file with hex values (light, and dark through `prefers-color-scheme`). This replaces `src/theme/colors.ts` in `AGENTS.md`.
- **CSS entry:** `src/global.css`, imported once in `src/app/_layout.tsx`.

Known risk: the guide was tested on Expo 57, React Native 0.86.3, Reanimated 4.5.1 and Worklets 0.10.1. This project has Expo 58, React Native 0.88.2, Reanimated 4.7.1 and Worklets 0.13.0. The declared package requirements allow it, but it is untested.

## Out of scope

- Shared components and real screens.
- Upgrading or downgrading Expo.
- Android styling.

## Steps

1. Install the app packages:
   `npm install --save-exact nativewind@5.0.0-rc.0 react-native-css@3.1.0-rc.0`
2. Install the build packages:
   `npm install --save-dev --save-exact tailwindcss@4.1.12 @tailwindcss/postcss@4.1.12 postcss lightningcss@1.30.1`
3. Add `"overrides": { "lightningcss": "1.30.1" }` to `package.json` (`@expo/metro-config` 58.0.27 accepts this version).
4. Add `postcss.config.mjs`.
5. Add `metro.config.js`, wrapped with `withNativewind`.
6. Add `src/global.css` and `src/theme/colors.css` with the colour table from `AGENTS.md`.
7. Add `nativewind-env.d.ts`.
8. Import the CSS in `src/app/_layout.tsx`.
9. Restyle the placeholder in `src/app/index.tsx` with class names, as a test.

Already in place, no change: Reanimated, Worklets, safe area context, `expo-system-ui`, and `"userInterfaceStyle": "automatic"` in `app.json`.

## Verification

- `npx tsc --noEmit`.
- `npx expo lint` (may need ESLint added; ask first).
- `npx expo-doctor`.
- `npx expo export --platform ios` into a temporary folder, to prove the CSS compiles. No server is left running.
- User checks on the iPhone: the test screen is styled, and colours change with light and dark mode.

## AGENTS.md updates

- Styling uses NativeWind v5 class names.
- Colours live in `src/theme/colors.css`, not `src/theme/colors.ts`.

---

## Report (filled in after building)

- What changed: `package.json`, `package-lock.json`, `postcss.config.mjs`, `metro.config.js`, `nativewind-env.d.ts`, `tsconfig.json` (changed by the tooling to include that file), `src/global.css`, `src/theme/colors.css`, `src/app/_layout.tsx`, `src/app/index.tsx`, `AGENTS.md`.
- What was checked: `npx tsc --noEmit` passes. `npx expo-doctor` passes 20/20. iOS and web exports build; the class names and light and dark colours are in the output.
- What was not checked / user must test: how it looks on the iPhone, in light and dark mode. `npx expo lint` was not run, because ESLint is not set up and adding it needs approval.
- Differences from the plan: the `## Design` section was no longer in `AGENTS.md` at build time, so the colour rule was added under Rules.
