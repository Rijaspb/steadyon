# Steady On — guide for coding agents

Read this whole file before you change anything.

## What this app is

Steady On is a UK iPhone app that helps people stop impulse spending on takeaways and shopping apps.

When the user opens an app like Uber Eats, Steady On shows a Screen Time shield with how much they have already spent this month, for example:

> Steady On. £86 on takeaways and £40 on shopping in December. Still ordering?

The shield is a **soft** one: it always has a **Continue** button that lets them into the app. We never block without a way through.

The shield is the main nudge. Do not build the iOS Shortcuts nudge: it is only a fallback idea if Apple is slow to approve the extensions.

- Users: people in the UK. Money is always GBP (£). Write all text in British English.
- Platform: **iPhone only**, portrait only. No Android, no iPad layout.
- Tone: calm and friendly. Never shame the user.

## Current version: v1 (first release)

Nothing is built yet beyond a basic setup. v1 includes everything below.

### Main features

1. **Sign in** with Apple or Google only. No email and password.
2. **Onboarding** (one question per screen; shown until the user reaches the paywall; then `profiles.onboarding_done_at` is set and, on later starts, signed-in users go to Home, see `features/setup/route.ts`):
   - Which apps tempt you (what the app is for), then "Private by design" (what stays on the phone; "Read our privacy policy" is a placeholder until the policy exists), then Apple's app picker.
   - Add your spending: shows how many apps were picked, then asks "What do you spend on?" (chips: takeaway, shopping, games; at least one). Each ticked chip gets a card with what you usually spend a month and what to be nudged at, in whole pounds. The categories come from the user, not from the picker. This replaces the old "rough monthly spend" and "monthly limit" steps.
   - Add what you spend in seconds (how to add an order: screenshot, or type it in).
   - How the nudge works (a picture of the shield, built from the user's own ticked categories and amounts; real Apple shields only allow an icon, a title, one short line, two buttons and colours). "How we count it" is the name of the add-what-you-spend page. After it comes the paywall, which has no dash and must always show Sign out, Restore purchases and Delete my account. The paywall ("You're all set") is UI only for now: it shows the ticked categories with "nudge at £X" and "N apps picked" (never app names), the trial end date, and Yearly (default, Save 48%) and Monthly cards. Prices and trial length live in `features/paywall/offer.ts`; later they must come from the App Store through RevenueCat. Sign out works; every other action shows "Coming soon".
- **DEVELOPMENT ONLY:** "Start free trial" goes to Home (`paywall.tsx`, `startTrial`), and `_layout.tsx` lets any signed-in user into `(tabs)` when `__DEV__`. **Both must be replaced by the real "payment succeeded" step before release, so nobody can skip the paywall.** In production the button shows "Coming soon" and only returning users reach Home.
- Home (`(tabs)/home.tsx`) uses a floating bar (`components/floating-bar.tsx`), the saved categories and nudge amounts (spent comes from the orders), and says "nudge", never "limit". "Nudge reached" uses the amber colours (`amber`, `amber-text`). The progress ring is plain views (`components/ring.tsx`, no drawing library).
- **Shield check (before release):** Apple's picker returns a category token when a whole category counts as picked (the user ticked the category row, or only one app of that category is installed). With `includeEntireCategory=true` (kept on, do not turn it off) it then also returns that category's apps as application tokens; the setting works from category to apps and is not what adds a category when someone ticks one app. When the shield is built, decide whether to shield the application tokens only or the category tokens too: a category token also covers apps installed later and apps in that category the user did NOT pick. Test on the iPhone: pick one app, keep another app of that category unpicked, open both; only the picked one may show the shield unless we deliberately choose category shielding. See `prompts/08-app-picker.md`.
- The stored picked-apps number is the count of applications only (`pickedAppCount`); screens show "N apps picked" from one helper (`features/apps/picked.ts`, `use-picked-summary.ts`); only categories or websites picked says "N picked"; the picker page itself keeps Apple's full wording ("2 apps and 1 category selected").
- "Add or change apps" and "Change your amounts" in the plus pop-up reuse the onboarding screens in edit mode (`features/apps/pick-apps-screen.tsx`, `features/spending/spending-screen.tsx`, routes `edit-apps` and `edit-amounts`): "Save", no dashes, back discards, and editing never changes `onboarding_done_at`. Apple's picker saves every tick at once, so leaving the apps page without saving puts back a snapshot of the earlier selection (`snapshotSelection` / `restoreSelection` in `features/apps/screen-time`). Saving writes the count (never names) to `profiles.picked_apps_count` and refreshes the shield's data (the picker's App Group selection and the spending copy).
- Settings (`(tabs)/settings.tsx`) is UI only: Sign out really signs out; Delete my account asks "Are you sure?" and then shows "Coming soon" (deletes nothing yet, must be real before release: Apple requires it); Manage subscription, Restore purchases and Terms and privacy policy show "Coming soon". The plus opens the `add-or-change` sheet, where all four options work: From a screenshot (needs the development or release build; "Coming soon" in Expo Go, hidden on web), Type it in, Add or change apps, and Change your amounts.
3. **Paywall** after onboarding: 7-day free trial, then **£3.99/month** or **£24.99/year**. Highlight the yearly plan as the default choice: "£24.99/year, just £2.08/month, save 48%". Uses RevenueCat.
4. **Home**: total spent this month, a ring and "left before your nudges", one card per set-up category (spent against its nudge amount, amber "Nudge reached"), the plus button, and the latest orders.
5. **Settings**: manage subscription, privacy policy, sign out, **delete my account** (Apple requires this).
6. **Type an order in** ("Type it in", page `log-order`): shop (suggestions from `features/scan/merchants.ts`, free typing allowed), amount in pounds (saved as whole pence, above £0, at most £10,000), date (Today, Yesterday, or a typed `DD/MM/YYYY`; never in the future; another day is stored at 12:00 UTC), and category (chips Takeaways, Shopping, Games & in-app; a known shop pre-selects it, an unknown shop needs a chip; the form never creates `other`). Saves with `source = 'manual'`; a failure keeps what was typed; a same shop + amount + UK day asks "Looks like you already added this. Add it again?". Tapping a recent order opens the same page to edit it, with **Delete order** (asks "Are you sure?").
7. **Add an order from a screenshot** (details below).

### Add an order from a screenshot

The user picks a screenshot of an order or a payment. The app reads the text **on the phone** and opens the order form already filled in, so the user checks it and taps Save. "Type it in" always stays.

Flow:

1. In the plus pop-up, the user taps **"From a screenshot"** and Apple's picker opens (cancel leaves them on the pop-up).
2. `app/scan.tsx` shows "Reading your screenshot".
3. The order form (`log-order`) opens as "Check your order" with the shop, amount, date and category that were found; anything not found is empty (the date is today). The form is the confirm screen.
4. Only **Save order** saves it, with `source = 'screenshot'`. One order per screenshot.

If neither a shop nor an amount was found, the form is empty with "We couldn't read that. Type it in instead." and saves as `manual`. In development, the form shows "Copies left" (temporary copies found after reading; must be 0).

## Hard rules for screenshots

- **No AI or LLM APIs.** Do not call OpenAI, Gemini, Claude or any cloud OCR service.
- **Screenshots never leave the phone.** Do not upload the image or the full text to Supabase, our server, or anyone else. Do not log the text to the console in production builds.
- **Only save the final result**: shop, amount, date, source. Nothing else from the screenshot.
- **Never save without the Confirm screen.** The user must always be able to fix a wrong number.
- Delete any temporary copy of the image after reading it.
- Ask for no photo access: Apple's one-photo picker does not need it.

## On-device text recognition

- Apple's Vision, through our own small local Expo module `modules/screenshot-text` (one Swift file: `readLines`, `clearPickedImages`; accurate level, language correction off). It never logs or writes the text.
- The module deletes the picker's temporary copy after reading, also on failure; leftovers are cleared at app start and before each scan.
- Needs the development build; **it will not work in Expo Go**. Picking uses `expo-image-picker`.
- iPhone only: `features/scan/ocr.ios.ts`; `ocr.ts` is the stand-in elsewhere, and the pop-up option is hidden on web.
- The result goes to the form through `features/scan/pending.ts` (memory only, never the page address).

## Shop matching (simple rules, no AI)

Put this code in `src/features/scan/` and keep it as plain TypeScript functions so it is easy to test.

### Known shops

Keep the list in `src/features/scan/merchants.ts`. Each shop has a display name and lower-case aliases:

| Shop        | Aliases to look for                       |
| ----------- | ----------------------------------------- |
| Uber Eats   | `uber eats`, `ubereats`, `uber *eats`     |
| Deliveroo   | `deliveroo`, `roofoods`                   |
| Just Eat    | `just eat`, `just-eat`, `justeat`         |
| McDonald's  | `mcdonald`, `mcdonalds`, `mcdonald's`     |
| Wetherspoon | `wetherspoon`, `jd wetherspoon`, `spoons` |
| KFC         | `kfc`                                     |
| Domino's    | `domino`, `dominos`, `domino's`           |
| Greggs      | `greggs`                                  |
| ASOS        | `asos`                                    |
| Amazon      | `amazon`, `amzn`                          |
| Other       | (user types it)                           |

Each shop also has a **category**: `takeaway` (Uber Eats, Deliveroo, Just Eat, McDonald's, Wetherspoon, KFC, Domino's, Greggs) or `shopping` (ASOS, Amazon). "Other" shops default to `other` and the user can change it. The order form shows the category and lets the user change it before saving. From a screenshot, an unknown shop with a delivery or service fee pre-selects `takeaway`; the form never creates `other`.

Matching rules:

- Make the text lower case and collapse extra spaces before matching.
- Match whole words where possible, so "amazon" does not match inside another word.
- If no shop is found, leave the shop empty for the user to pick.

### Amount rules

- Money like `£12.50`, `£12`, `12.50 GBP`, `-£12.50`, `£1,234.50`; a number without £ counts only on a total line.
- "Paid"/"charged" lines first, then "total", then the amount on or under the shop's name, then the largest.
- Ignore amounts next to `balance`, `available`, `subtotal`, `delivery`, `service fee`, `tip`, `refund`, `saving`, `discount`, `voucher`, `promo`, `credit`, `off`.
- Ignore amounts above £500 (the user can type it).
- Store money as **whole pence** (`1250` for £12.50). Never use floats for saving.
- If two shops appear, a delivery app (Uber Eats, Deliveroo, Just Eat) wins.

### Date rules

- Look for UK dates like `13 Dec`, `13 December 2026`, `13/12/2026`, `Today`, `Yesterday`.
- Treat `13/12/2026` as day/month/year (UK), never month/day.
- If no date is found, or it is in the future, use today. A date without a year is the latest one not in the future.

### Duplicates

Before saving, check for an order with the same shop, same amount and same day. If found, ask: "Looks like you already added this. Add it again?"

### Tests

Add unit tests for the matching code with real-looking sample text (Monzo, Starling, Barclays, Uber Eats, Deliveroo receipts). Put sample texts in `src/features/scan/__fixtures__/`. Use fake names and numbers only. Never commit real bank screenshots.

## Tech stack

- **App:** Expo (React Native) + TypeScript + Expo Router. Builds with EAS.
- **Login and data:** Supabase (Apple and Google sign-in, Postgres with row-level security).
- **Backend:** Express 5 in `backend/` (plain JavaScript). Its main job is `GET /nudge/:token`, which returns the plain-text nudge for iOS Shortcuts.
- **Payments:** RevenueCat (Apple in-app purchase).
- **Screen Time:** Apple Family Controls through `react-native-device-activity` (pinned to 0.6.1), which adds three app extensions: `ShieldConfiguration`, `ShieldAction` and `ActivityMonitorExtension`. Native code, development build only.
- **Apple approvals:** the app and each of the three extensions need their own Family Controls (Distribution) approval (bundle IDs `com.getsteadyon.app.<extension name>`). Without all four, even a development build fails.

### Where data lives

- The app reads and writes the user's own `profiles` and `orders` **directly through Supabase**. Row-level security makes sure users only see their own rows.
- `orders` columns: `id`, `user_id`, `merchant`, `amount_pence`, `ordered_at`, `source` (`'manual'` or `'screenshot'`), `category` (`'takeaway'`, `'shopping'`, `'games'` or `'other'`).
- Monthly totals come from `supabase.rpc('month_totals')`, never by adding up on the server. Months use UK time. Home gets them, and the latest 10 orders, from `features/orders/provider.tsx` (`useOrders()`), which reloads after every add, edit or delete and when the app returns to the front. "This month" counts every category; the ring, "left before your nudges" and the bars use only the set-up categories. The first-day card shows only when there are no orders this month.
- The phone copy `steadyon-month` in the App Group (`{ month, spentPence per category, orderCount }`, via `features/orders/local.ts`) is rewritten after every load and change: amounts, categories and the month only, never shop names or app names. The shield text is built from it when the shield is built.
- Categories in code are `takeaway`, `shopping`, `games` (`features/categories.ts`), plus `other` for orders. The `orders.category` check already allows `'games'` (`supabase/setup.sql`).
- The setup (spending from "Add your spending", the picked-apps count, `onboarding_done_at`) lives in Supabase and is loaded once after sign-in by `features/setup/provider.tsx` (`useSetup()`); screens never read it any other way. Spending is in `category_limits` (whole pence), the count in `profiles.picked_apps_count`. **Only counts, categories and amounts are stored, never app names or the picker selection.** A copy of the spending is kept on the phone in the App Group as `steadyon-spending` (`{ takeaway: { usualPounds, nudgeAtPounds }, … }`, only the ticked categories, via `features/spending/local.ts`) for the shield and as a fallback; Supabase is the source of truth.
- Routing (`features/setup/route.ts`, used by `_layout.tsx` and `index.tsx`): signed out → welcome; setup could not be loaded → the "We couldn't load your setup" screen (Try again, Sign out; never onboarding by mistake); `onboarding_done_at` set → Home; otherwise onboarding. Reaching the paywall writes `onboarding_done_at` to Supabase only; the app uses it on the next start, so the paywall is not pulled away mid-session. The paywall stays reachable for any signed-in user. The paid check comes later.
- After any order is saved, edited or deleted, the app gets new totals and rewrites the shield text in the App Group, e.g. "£86 on takeaways and £40 on shopping in December. Still ordering?". Leave out a category with £0.

### Database (Supabase SQL)

The full database, including permissions, is `supabase/setup.sql`; it is run once in the Supabase SQL Editor. New tables and functions need explicit `grant`s or the app cannot reach them. Do not change these tables without asking. If a change is needed, write it as new SQL and tell the user to run it. The tables, policies and functions are:

```sql
-- Profiles: one row per user, made automatically on sign-up
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nudge_token text unique not null
    default encode(extensions.gen_random_bytes(16), 'hex'),
  monthly_limit_pence integer not null default 0
    check (monthly_limit_pence >= 0),
  picked_apps_count integer not null default 0
    check (picked_apps_count >= 0),
  onboarding_done_at timestamptz,
  created_at timestamptz not null default now()
);

-- Orders: each takeaway or shopping order
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  merchant text not null,
  amount_pence integer not null check (amount_pence > 0),
  ordered_at timestamptz not null default now(),
  source text not null default 'manual'
    check (source in ('manual', 'screenshot')),
  category text not null default 'takeaway'
    check (category in ('takeaway', 'shopping', 'games', 'other'))
);
create index on public.orders (user_id, ordered_at desc);

-- Category limits: usual spend and nudge amount per category, whole pence
create table public.category_limits (
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('takeaway', 'shopping', 'games')),
  usual_pence integer not null check (usual_pence >= 0),
  nudge_at_pence integer not null check (nudge_at_pence > 0),
  primary key (user_id, category)
);

-- This month's totals per category (UK time), for the signed-in user only
create function public.month_totals()
returns table (category text, total_pence bigint, order_count bigint)
language sql stable security invoker
as $$
  select category, sum(amount_pence), count(*)
  from public.orders
  where user_id = auth.uid()
    and ordered_at >= date_trunc('month', now() at time zone 'Europe/London')
                      at time zone 'Europe/London'
  group by category;
$$;

-- Subscriptions: who has paid. Only the backend writes here.
create table public.subscriptions (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  is_active boolean not null default false,
  product_id text,
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Row-level security
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.subscriptions enable row level security;
alter table public.category_limits enable row level security;

create policy "own profile" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "own orders" on public.orders for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own category limits" on public.category_limits for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Read only. No insert/update/delete policy on purpose.
create policy "read own subscription" on public.subscriptions
  for select using (auth.uid() = user_id);

-- Make a profile automatically when a user signs up
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

Notes:

- Money is always whole pence (`integer`), never decimals.
- `nudge_token` is a random 32-character code. It is the only protection on `/nudge/:token`, so never show it in logs or share it.
- The backend connects with the database password, which skips row-level security. So every backend query on user data must filter by the correct `user_id` itself.

### Who has paid (paid users only)

- Only users with an active subscription (including the 7-day free trial) can use the app. Everyone else sees the paywall.
- The paywall must always show **Restore purchases**, **Sign out** and **Delete my account**, so users whose trial or subscription ended can still leave (Apple requires account deletion to be reachable).
- Login is **Supabase Auth** (Apple and Google). After login, call RevenueCat `logIn` with the Supabase user ID so both use the same ID.
- **In the app:** check the RevenueCat entitlement `pro` to decide between paywall and dashboard.
- **In the database:** table `subscriptions` (`user_id`, `is_active`, `product_id`, `expires_at`, `updated_at`). Users can only **read** their own row. Only the backend writes to it. Never put a paid flag on `profiles`, because users can edit their own profile.
- **Backend:** `POST /webhooks/revenuecat` updates `subscriptions`. Reject any request without the correct secret header (`REVENUECAT_WEBHOOK_SECRET`). Follow RevenueCat's webhook docs for event names and fields.
- `GET /nudge/:token` must check `subscriptions`. If not active or expired, return: "Your Steady On subscription has ended."

### Secrets

- The backend uses the database password and CA certificate from its own `.env`. **Never** put the database password, service-role key or any secret in the app.
- App env variables must start with `EXPO_PUBLIC_` and are public. Only the Supabase URL (`EXPO_PUBLIC_SUPABASE_URL`), publishable key (`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) and API URL go there. Google sign-in uses the iOS secure browser sheet with PKCE, so the app holds no Google client IDs.

## Folder layout

```
src/
  app/                    # screens only (Expo Router)
    (auth)/welcome.tsx
    (onboarding)/...
    paywall.tsx
    (tabs)/home.tsx       # Home (the root index.tsx only redirects)
    (tabs)/settings.tsx
    log-order.tsx         # page: type an order in, or edit one (with an id)
    scan.tsx              # "Reading your screenshot", then the order form
  features/
    scan/                 # screenshot reading: ocr.ios.ts, parse.ts, merchants.ts, pending.ts, tests
    orders/               # save, list, delete orders
    auth/
  components/             # shared UI (Button, Card, Chip, ProgressBar)
  lib/supabase.ts
  theme/colors.css        # the only file with colour values
  theme/tokens.css        # type, spacing, radii, shadows
  global.css              # NativeWind entry, imported once in app/_layout.tsx
```

Keep non-screen code out of `src/app/`.

## Who owns what

Each tool has one job. **Ask before moving a job to a different tool** or adding a new service.

| Job                                         | Owner                        |
| ------------------------------------------- | ---------------------------- |
| Login and sessions (Apple, Google)          | Supabase Auth                |
| User data (profiles, orders, subscriptions) | Supabase Postgres            |
| Payments and who has paid (source of truth) | RevenueCat                   |
| Nudge link and RevenueCat webhook           | Express backend (`backend/`) |
| Reading screenshot text                     | Apple Vision, on the phone   |
| Picking tempting apps / Screen Time         | Apple Family Controls        |
| Building and shipping the app               | Expo + EAS                   |

## How we build features

For every new feature or change that touches several files, follow these 6 steps. Small changes (button text, explaining a file) can skip this.

1. **Understand.** Read the relevant code, this file, the current docs for any library involved, and any installed skills.
2. **Ask.** If anything is unclear, ask the user before planning. Do not guess.
3. **Plan.** Copy `prompts/template.md` to a new numbered file, for example `prompts/03-screenshot-scan.md`, and fill it in.
4. **Stop and wait.** Show the plan and wait for the user to approve it. **Do not write app code before approval.**
5. **Build.** Follow the plan step by step. Check as you go.
6. **Verify and report.** Run the checks in "Before you say a task is done", add a report to the bottom of the plan file, and add any long-term decisions to this file.

Build the screen first with fake (mock) data, then connect the real service in a separate step. If something breaks, there is only one place to look.

## Building from designs

The design reference is `design-reference.png` in the project root. Open it before building or changing any screen.

When the user gives a design image, **match it**: layout, spacing, sizes, icons and text. Do not redesign it. Use the existing tokens and components. If something in the design is unclear or missing, ask.

## Design system (fixed)

- The values in `src/theme/colors.css` and `src/theme/tokens.css` are settled. **Do not change, add or remove one unless the user asks.** If a design seems to need a new value, ask first.
- Light mode only.
- Font is Figtree. Show text with `Text` from `src/components/text.tsx`, using its variants and tones.
- Build screens from `src/components/`. Do not restyle a component from a screen; `className` there is for layout only.
- Spacing steps: 1 = 4, 2 = 8, 3 = 12, 4 = 16, 6 = 24, 8 = 32. Screen edge padding is 16 (24 on welcome and onboarding). No arbitrary values such as `p-[13px]`.
- Text variants include `hero` (34, welcome headlines) and `logo` (36, the "steady on" wordmark).
- Photos are free Unsplash images bundled in `assets/images/`. Never AI-generated, and never showing a delivery company's logo.
- One job per screen. Buttons within thumb reach.
- Show money as `£12.50`. Use `Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })`.
- Every screen needs empty, loading and error states.
- Add accessibility labels to buttons and inputs.

## Not in this version

Bank connections (Plaid, TrueLayer, etc.), CSV import, AI parsing, charts, streaks, social features, Android, email/password login, blocking apps with no way through, the iOS Shortcuts nudge. Do not add these unless asked.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo start --web        # quick preview in the browser (native features hidden)
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`). No local Xcode needed (we develop on Windows). Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand. Configure native behaviour in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. Text recognition, Screen Time and Apple sign-in need the development build. Don't try Expo Go for these, even if a skill says to try Expo Go first. For everything else, Expo Go or the browser is fine.
- If a skill disagrees with this file, **this file wins**.
- Style with NativeWind v5 class names (`className="bg-background text-text"`). Colour values live only in `src/theme/colors.css`.
- Prefer Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- Bundle ID is `com.getsteadyon.app`. App Group is `group.com.getsteadyon.app`.
- Do not start servers, run builds or change `app.json` signing settings unless asked.
- **Never** put secret keys in the app. Only `EXPO_PUBLIC_` values that are safe to be public.
- **Ask before** adding a new dependency, deleting any data, or changing the architecture.
- For any library or service (Supabase, RevenueCat, Expo modules), read its current official docs first. Prefer its `llms.txt`, MCP server or skill if it has one. Do not rely on memory.
- For Expo, use the versioned Expo docs above. Context7 is fine as a backup. Look things up once, not in both.
- After installing packages or changing `app.json` / config plugins, tell the user to restart with `npx expo start -c`, and say if a new development build is needed.
- Keep this file short. Only add things that can't be learned by reading the code.

## Before you say a task is done

1. `npx expo lint` passes.
2. `npx tsc --noEmit` passes.
3. Tests for any changed matching code pass: `npm test` (Node's built-in runner, `*.test.ts` beside the code; imports between tested files end in `.ts`).
4. No secrets, real bank data or screenshot text in the code or logs.
5. Write a short report (at the bottom of the plan file, and in chat):
   - What changed, and in which files.
   - What you actually checked, and how.
   - What you could **not** check, and what the user must test on the iPhone.
   - Any difference from the plan or the design, and why.
   - Anything added to this file.

Never say something works unless you checked it.
