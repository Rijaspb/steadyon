# 08 — Pick your apps, and the Steady On shield

## Goal

1. "Choose apps" asks for Screen Time permission, then shows "Pick your apps" with Apple's list inside our screen.
2. The choice is saved on the phone, in the App Group.
3. Opening a chosen app shows our shield: **"Steady On."** / **"£86 on takeaways and £40 on shopping in December. Still ordering?"** with **Not now** and **Continue**.
4. Continue opens that app. The shield comes back later.

## Library or our own native module?

| | `react-native-device-activity` 0.6.1 | Our own module |
|---|---|---|
| Swift to write | None to start: picker, three extensions and config plugin included | All of it, plus extension targets (needs `@bacons/apple-targets` or our own plugin) |
| Building on Windows | Fewer failed cloud builds | Every Swift mistake costs one EAS build |
| Fit | General purpose, set up through configuration | Exactly ours, much less code |
| Risk | Third party. Last release February 2026. Expo SDK 58 support not stated (it asks for `expo >= 52`). Open issues: a crash on a bad saved selection (#96), app picks sometimes turning into whole categories (#95) | Untested code we must maintain |

**Recommendation: the library, pinned to 0.6.1.** (Earlier I suggested our own module. That was for a picker only; three extensions change the balance.) Step 3 is a test build before any screen work. If it fails on SDK 58, we stop and choose again.

## Apple approval: every ID

Apple says each extension needs its own Family Controls (Distribution) request.

| Bundle ID | What it does | Status |
|---|---|---|
| `com.getsteadyon.app` | The app: permission, picker | Approved (you) |
| `com.getsteadyon.app.ShieldConfiguration` | Draws the shield | **To file** |
| `com.getsteadyon.app.ShieldAction` | Handles the two buttons | **To file** |
| `com.getsteadyon.app.ActivityMonitorExtension` | Puts the shield back | **To file** |

- Request at https://developer.apple.com/contact/request/family-controls-distribution, one per ID. Then enable "Family Controls (Distribution)" and the App Group `group.com.getsteadyon.app` on each ID.
- IDs confirmed with `npx expo config` after installing. The library's README says `.ActivityMonitor`; that is wrong.
- Apple Team ID: `HQ7ZMZT222`.
- The library warns that without all approvals you cannot even make a development build in the cloud.

## Decisions

- **Permission:** `requestAuthorization(.individual)` before the picker. If refused: a friendly message, "Try again" and "Not now".
- **Picker:** inline in our screen (`DeviceActivitySelectionViewPersisted`), with count and "Continue". Apple's categories cannot be removed.
- **Privacy:** selections are opaque codes, kept in the App Group, never sent anywhere.
- **Shield text:** title "Steady On.", then per-category totals: "£86 on takeaways and £40 on shopping in December. Still ordering?". A category at £0 is left out; with no orders this month: "Still ordering?". It names the month, so an old figure is never shown as "this month".
- **Totals:** from `month_totals()`. The app rewrites the text after any order is saved, edited or deleted. **This plan uses fixed sample text**; real totals come with plan 09 or later.
- **Shortcuts:** the shield replaces the Shortcuts nudge as the main nudge. Shortcuts is not built.
- **Shield buttons:** "Not now" closes the app. "Continue" unshields only that app and starts a timer.
- **Shield returns** after about 15 minutes. Apple does not document the shortest allowed interval, so this is to be confirmed on the phone.
- **Colours** come from the theme; none are written into the code.
- **Sign out** removes every shield and timer. (The paywall plan must do the same when a subscription ends.)
- **Expo Go and web:** no picker or shield; the screen says so and lets you continue.

## Out of scope

Opening Steady On from the shield, changing apps in Settings, order logging, real totals in the shield text, paywall, the Shortcuts nudge.

## Steps

1. Read the library docs at 0.6.1 and Apple's docs.
2. Install it, configure `app.json` (entitlement, App Group, Apple Team ID). Confirm the four IDs with `npx expo config`. No build yet.
3. **You** file the approvals. Then a test build: permission, picker, a fixed-text shield.
4. `src/features/apps/`: permission, selection, shield on/off, shield text.
5. `(onboarding)/pick-apps.tsx`, wired between step 1 and step 2.
6. Continue button and re-shield timer.

## Verification

- Agent: `tsc`, lint, expo-doctor, hidden-browser run of the Expo Go fallback. **Swift cannot be compiled on Windows.**
- You, on the iPhone: permission, picking, shield on a chosen app, both buttons, shield returning, sign out removing it.

## AGENTS.md updates

- v1 now shows a Screen Time shield with a Continue button. It replaces "We do not block apps" and narrows "Not in this version: blocking apps" to blocking without a way through.
- New library and three extensions. Development builds need all four approvals.

---

## Report (filled in after building)

### Steps 1 and 2 (15 December 2026)

- What changed:
  - `package.json`, `package-lock.json`: `react-native-device-activity` 0.6.1, pinned.
  - `app.json`: the library's plugin with App Group and Team ID; `ios.appleTeamId`. The plugin adds the Family Controls and App Group entitlements.
  - `.gitignore`: `/targets`, which the plugin rewrites every time the config is read.
  - `AGENTS.md`: soft shield, Shortcuts as fallback only, the library, the four approvals.
- What was checked: `npx expo config` (three extensions, each with Family Controls and the App Group; app entitlements correct), `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` (20/20). All pass.
- What was not checked: nothing native. No build was made, so whether the library compiles with Expo SDK 58 is still unknown.
- Differences from the plan: none. Steps 3 to 6 wait for Apple's approvals.

### The "Pick your apps" page (15 December 2026)

Built ahead of the Apple approvals, at your request.

- What changed:
  - `src/app/(onboarding)/pick-apps.tsx`: the page. "Choose apps" now opens it, and Continue goes to step 2.
  - `src/features/apps/`: Screen Time permission and Apple's picker (`screen-time.ios.tsx`), the count label, and a sample list for Expo Go and the browser.
  - `src/components/check-row.tsx` (new), `text-field.tsx` (`pill`).
  - `dashboard.tsx`, `_layout.tsx`: a development-only "Try onboarding" button, because existing accounts skip onboarding.
  - `supabase/setup.sql`: added `category` and `month_totals()`. Not run yet.
- What was checked: `tsc`, lint, an iPhone JavaScript bundle, and a headless browser run (new user, ticking, search, no match, Continue, the development button).
- What was not checked / user must test: the page on the iPhone, including the keyboard with the search box. Permission and Apple's picker need a development build, so they have never run.
- Differences from your design: no Social or Games rows (you asked); ten shops, so the list scrolls; nothing is ticked at first; Continue works with nothing ticked. In the full app the list is Apple's and will look different.
- Still to do: shield, Continue button on the shield, re-shield timer, removing the choice on sign out.

### Note added in plan 16: category tokens and the shield (must check before release)

Apple's picker returns a **category token** when a whole category counts as picked: the user ticked the category row, or only one app of that category is installed on the phone. With `includeEntireCategory=true` (which we set and leave as it is) the selection then also returns that category's apps as application tokens. So the setting works from category to apps; it is not what adds a category when someone ticks one app, and it must not be turned off. The log showed, for example, 3 apps with 2 categories.

When the shield is built we must **decide whether to shield the application tokens only, or the category tokens too**. A category token would also cover apps installed later and apps in that category that the user did **not** pick. Test on the iPhone before release:

1. Pick one app in a category where you also have **another** app installed that you do not pick.
2. With the shield active for the saved selection, open the picked app: the shield must show.
3. Open the other, unpicked app from the same category: it must **not** show the shield (unless we deliberately choose category shielding).
4. If it does show, build the shield from the application tokens only, then repeat the test. Also test ticking a whole category on purpose, in case we offer that.
