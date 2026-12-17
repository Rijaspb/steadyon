# 17 — Add an order from a screenshot

## Goal

In the plus pop-up, "From a screenshot" lets the user choose a screenshot of an order confirmation. The app reads it on the phone and opens the order form from plan 09, already filled in. The user checks it and taps **Save order**. "Type it in" stays.

## Hard rules (from AGENTS.md)

- All reading happens on the phone. No AI or LLM API, no cloud OCR, no upload.
- The screenshot never leaves the phone and we do not save it.
- The user always confirms before anything is saved.
- Only the shop, amount, date and category are stored, with `source = 'screenshot'`. Never the image or the text.

## Decisions

### Choosing the picture: `expo-image-picker` (~58.0.10, Expo's own)

- `launchImageLibraryAsync`, images only, one picture, no editing, no base64, no EXIF.
- Apple's one-photo picker needs **no photo permission**, so we never ask for access to the library. The app only receives the one picture the user taps.
- Config plugin in `app.json`: camera and microphone permissions off, a plain British photo sentence (in case iOS ever shows it). This is not a signing setting.
- Needs a new development build.

### Reading the text: our own small Expo module using Apple's Vision

| Option | For | Against |
| --- | --- | --- |
| **Own local module** `modules/screenshot-text` (recommended) | Apple Vision only; returns where each line sits, so "Total" and "£18.40" on the same row can be joined; we control that nothing is kept or logged; deletes the temporary copy itself; no third party | About 60 lines of Swift that I cannot compile on Windows: a mistake only shows up in the EAS build |
| `expo-text-extractor` 2.0.0 (February 2026) | Ready made, uses Vision on iOS | Returns plain strings with no positions, so label and amount in two columns can come apart; does not set recognition level or language; also brings Google ML Kit for Android |
| ML Kit packages | Popular | Not Apple Vision |

The module has two functions: `readLines(uri)` returns `{ text, x, y, width, height }` for each line, and `clearPickedImages()`. Settings: accurate level, English, language correction off (so it does not "correct" shop names and amounts). It adds no npm dependency. Needs the same new build. Before writing it I will read the current Expo Modules docs and Apple's Vision docs.

### What happens

1. Tap "From a screenshot" → Apple's picker. Cancel returns to where the user was.
2. A page says **"Reading your screenshot"** with a spinner.
3. The order form opens with what was found, titled "Check your order", with the line "Read on your phone. Check it, then save." Anything not found is empty.
4. If neither a shop nor an amount was found (or reading failed): the empty form with **"We couldn't read that. Type it in instead."**
5. Nothing is saved until the user taps **Save order**. The duplicate question is the same as now.

### Matching rules (`src/features/scan/parse.ts`, plain functions)

`joinRows(lines)` puts pieces on the same row together, left to right, rows top to bottom. Then `readOrder(rows, now)` returns `{ shop, amountPence, day, category }`, each possibly empty (day falls back to today).

**Amount**
- Understands `£18.40`, `£ 18.40`, `£18`, `18.40 GBP`, `-£18.40`, `£1,234.50`, and `£18,40` (a misread comma). Turned into whole pence without floats.
- Never taken from lines with: subtotal, delivery, service fee, tip, saving, saved, discount, voucher, promo, refund, credit, balance, available. "Total savings" counts as a saving.
- Ignores amounts above £500 and £0.
- Preference: (1) "total paid", "amount paid", "you paid", "charged", "paid"; (2) "order total", "total"; (3) otherwise the largest remaining amount. If two lines are equally good, the lower one on the page wins (usually the figure after discounts).
- A label with the amount on the next line is handled. A "Total 18.40" with no £ is accepted on total lines only.

**Shop**
- `findMerchant` from `merchants.ts`, row by row.
- If two shops appear, a delivery app (Uber Eats, Deliveroo, Just Eat) wins, as that is who was paid.

**Date**
- `Today`, `Yesterday`, `13 Dec`, `Sun 13 December 2026`, `Dec 13`, `13/12/2026` (day first).
- Prefers a line about the order (ordered, placed, delivered, paid). A date without a year is the most recent one that is not in the future. None or a future date → today.

**Category** comes from the shop. No known shop but the text mentions a delivery fee or service fee → Takeaways. Otherwise the user picks a chip.

**Limit to expect:** many Uber Eats, Just Eat and Deliveroo screens show the restaurant's name and not the app's. The shop will then be empty (or the restaurant, if we know it, e.g. McDonald's).

### Privacy: how the screenshot is read and dropped

- The picker puts a temporary copy in the app's cache. `readLines` deletes it as soon as it has read it, **also when reading fails** (`defer`). It only ever deletes files inside the app's own cache, never the user's photo.
- `clearPickedImages()` empties the picker's cache folder when the app starts and before each scan, in case the app was closed half way. I will check the folder name in the installed library.
- The text lives only in memory while it is being matched. Only the four results are passed to the form, held in memory, **not** in the page address, and cleared once read.
- No `console.log` or `print` anywhere in `features/scan/` or the module. Nothing from the text goes into error messages.
- No network call in the scan code. Saving sends only shop, amount, date, category and source, as the form does now.
- Checks: I search the scan code and module for logging, network and file-writing calls, and list the result. On the phone, a development-only line shows how many temporary copies are left (a number only), which must be 0.
- This makes "Screenshots are read on your phone, then dropped. We never save them." true. The photo stays in the user's own Photos; we do not touch it.

### Tests without a new tool

Node's built-in test runner (`node --test`, already on this machine) runs the TypeScript files directly. No new dependency. It needs `allowImportingTsExtensions` in `tsconfig.json`, `.ts` on imports inside `features/scan/`, and an `npm test` script.

### Differences from AGENTS.md (approving the plan approves these)

- The order form is the confirm screen. No separate `scan/confirm.tsx`.
- One order per screenshot. No tick-box list for several orders.
- Failure message is your new one, not "We couldn't read this one. Add the details yourself."
- "Use Apple's Vision through a library": we write the small module ourselves.
- Entry point is the plus pop-up only (Home has no separate button).

### Questions for you (my suggestion first)

1. Own Vision module (recommended), or `expo-text-extractor` for less native code?
2. One order per screenshot, with several-order bank lists left for later?
3. Is the Node built-in test runner fine?

## Out of scope

The real shield, RevenueCat, the paywall, noticing new screenshots by itself, bank data, several orders from one screenshot, the camera, sharing a screenshot into the app from Photos.

## Steps

I stop after each step so you can test. I do not commit until you say it works.

### Step 1: Matching and tests (no new build)

- `src/features/scan/lines.ts` (new): a line of text with optional position; `joinRows`.
- `src/features/scan/money.ts` (new): find money in a line.
- `src/features/scan/dates.ts` (new): find the order day.
- `src/features/scan/parse.ts` (new): `readOrder`.
- `src/features/scan/__fixtures__/` (new): made-up texts for Uber Eats, Just Eat, Deliveroo, McDonald's, Greggs, Amazon, plus Monzo, Starling and Barclays single payments. No real names or numbers.
- `src/features/scan/parse.test.ts` (new). Messy cases: "£" in different places, a space after "£", commas, two totals, discount and refund lines, "Total savings", subtotal and fees, label and amount split, text in a different order, no amount, no shop, two shops, dates with and without a year, a January order with a December date, a future date, over £500.
- `tsconfig.json`, `package.json` (test script), `merchants.ts` (import ending only).

Test: nothing to do on the iPhone. I show you the test results; you can read the example texts and tell me what your real screens look like (describe the words, do not paste anything private).

### Step 2: Picker and reading (new build)

Rules for the Swift (added when the plan was approved):
- As small as possible: one Swift file, one module, the two functions, nothing else.
- The project has no Swift of its own, so it follows the pattern of installed Expo modules that already build in this app: `node_modules/expo-secure-store/ios/SecureStoreModule.swift` and `expo-device/ios/DeviceModule.swift` (`Module`, `definition()`, `Name`, `AsyncFunction`, Expo exceptions), and `expo-device/ios/ExpoDevice.podspec` for the podspec.
- The recognised text is never logged, printed or written anywhere. It is only returned to the app.
- **I show you the Swift code (and the podspec and config) to review before you run any EAS build.** No build until you say the code is fine.
- When positions come back, they are passed to `TextLine` (`x`, `y`, `height`), measured from the top left.

- `npx expo install expo-image-picker`
- `modules/screenshot-text/` (new): `expo-module.config.json`, `index.ts`, `ios/` (Swift and podspec). iOS only.
- `app.json`: the image-picker plugin.
- `src/features/scan/ocr.ios.ts` and `ocr.ts` (new): pick, read, clear.
- `src/app/scan.tsx` (new): "Reading your screenshot", errors.
- `src/app/add-or-change.tsx`, `src/app/_layout.tsx`: open it; clear old copies at start. The option is hidden on web.
- In this step the result is shown on a **development-only** screen (shop, amount, date, category, copies left), so reading can be checked before the form is involved.

Then you build (from the project folder, after you have reviewed the Swift):

```
npx eas-cli@latest build --profile development --platform ios
```

Install it from the link EAS gives, then run `npx expo start -c --dev-client`. If the build fails in the Swift code, send me the error lines from the build log.

Test on the iPhone:
- No photo permission question appears.
- Cancel in the picker returns without an error.
- Read 3 or 4 real screenshots; tell me which of shop, amount and date were wrong.
- A photo with no text gives "nothing found".
- "Copies left" is 0 each time.
- Airplane mode: reading still works.

### Step 3: Fill in the order form (no new build)

- `src/features/scan/pending.ts` (new): holds the four results in memory, read once.
- `src/features/orders/order-form-screen.tsx`: start filled in; "Check your order"; the "couldn't read that" message.
- `src/features/orders/remote.ts`, `provider.tsx`: a new order can be `manual` or `screenshot`; editing never changes the source.
- `src/app/scan.tsx`: go to the form and remove the development result screen.
- `AGENTS.md`.

Test on the iPhone:
- A real order screenshot fills in the form; change a field; Save; Home updates.
- In Supabase Table Editor the row has `source = screenshot` and nothing else from the picture.
- Back without saving: nothing is added.
- Reading the same screenshot twice asks "Add it again?".
- A screenshot with nothing useful shows the message and an empty form.
- "Type it in" still opens empty, also right after a scan.
- Editing a screenshot order keeps `source = screenshot`.

## Verification

- Every step: `npm test`, `npx tsc --noEmit`, `npx expo lint`. Steps 2 and 3 also an iPhone bundle export.
- Step 2 also: `npx expo-doctor`, and a check that autolinking sees the module.
- I **cannot** compile Swift here, run Apple's picker or Vision, or reach the form in a browser. Those are your tests.

## AGENTS.md updates

- Flow: plus pop-up → picker → reading page → the order form (the confirm screen); one order per screenshot; the new failure message; remove `scan/confirm.tsx` from the folder layout.
- Reading: the local module `modules/screenshot-text` (Vision); the picker needs no photo permission; the temporary copy is deleted by the module and swept at start.
- Matching rules as above (words preferred and ignored, over £500, delivery app wins, dates).
- Tests run with `npm test` (Node's built-in runner); replace "No test tool is set up yet".

---

## Report (filled in after building)

- What changed:
- What was checked:
- What was not checked / user must test:
- Differences from the plan:

### Step 1 (16 December 2026): matching and tests

- What changed: `features/scan/` has `lines.ts`, `money.ts`, `dates.ts`, `parse.ts`, `parse.test.ts` and nine made-up example texts; `npm test` added; `allowImportingTsExtensions` in `tsconfig.json`; AGENTS.md says how tests run. No new dependency. Nothing in the app uses this code yet.
- What was checked: `npm test` (27 pass), `tsc`, lint; a search found no logging or network call in `features/scan/`.
- Not checked: how the rules do on text Vision really reads (step 2). The example texts are my own guesses at real screens.
- Differences from the plan: `lines.ts` is its own file; `merchants.ts` did not need changing. Added: an amount beside or under the shop's name is preferred when there are no total words (AGENTS.md rule), and a label carries to the amount on the next line but not across a column of labels. The test file asks for Node's types itself (`@types/node` is already installed by other packages, not listed directly).

### Step 2 (16 December 2026): picker and reading, written but not yet built

- What changed: `expo-image-picker` added (and its plugin in `app.json`: camera and microphone off); `modules/screenshot-text/` (config, podspec, one Swift file, `index.ts`); `features/scan/ocr.ios.ts` and `ocr.ts`; `app/scan.tsx` (development-only result); the plus pop-up opens the picker (development only for now, hidden on web); old copies are cleared at app start.
- What was checked: `npm test`, `tsc`, lint, iPhone bundle export, `expo-doctor` 20/20, autolinking lists `ScreenshotTextModule`, the only photo sentence in the app config is ours (no camera or microphone), and a search of the module and scan code found no logging, network or file-writing call.
- Not checked: the Swift has not been compiled; the picker and Vision have not run.
- Differences from the plan: `VNImageRequestHandler(url:)` reads the file directly (less code, and it follows the picture's rotation). `clearPickedImages` returns how many copies it found, which is the "copies left" number. The pattern follows the `definition()` style of expo-secure-store and expo-device (expo-crypto uses a newer style). The picker opens from the pop-up itself, so cancel leaves you there.
- Tested by you on the iPhone: the build works, no permission question, one real screenshot read correctly, a photo with no text handled. "Copies left" was too easy to miss, so it is now the bottom line (development only). Not reported yet: cancelling the picker, airplane mode.

### Step 3 (16 December 2026): fill in the order form

- What changed: `features/scan/pending.ts`; `app/scan.tsx` now opens the order form (the development result page is gone); the form starts filled in ("Check your order") or empty with the "couldn't read" message; a new order can be `screenshot` or `manual`; editing never changes the source; the pop-up option works outside development; "Copies left" is at the bottom of the form in development; AGENTS.md updated.
- What was checked: `npm test`, `tsc`, lint, iPhone bundle export; no logging or network call in the module or scan code.
- Tested by you on the iPhone (17 December 2026): the form fills in, nothing is saved before Save, the source is `screenshot`, a photo with no text gives the empty form.
- Differences from the plan: an unreadable screenshot that you then type in is saved as `manual`, as nothing came from the picture.
