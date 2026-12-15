# 09 — Log an order, and the dashboard

**On hold.** You asked for the app-picking page first; the dashboard and order logging come later. Not approved, not built.

## Goal

1. The dashboard shows what you have spent this month: the total, each category, progress against your limit, and your recent orders.
2. "Log an order" opens a sheet: pick the shop, type the amount, Save. The dashboard updates.
3. You can try all of it in the browser with made-up data, before it touches Supabase.
4. Once connected, the orders are yours in Supabase and the shield text uses the real totals.

## Questions for you (please answer before I build)

1. **Which look?** The new AGENTS.md says system font, light and dark mode, and a new colour table (`#2563EB`…) in `src/theme/colors.ts`. The app as built follows `design-reference.png`: Figtree, light only, `colors.css`. **My suggestion: keep the built look for this plan**, and put AGENTS.md back in line with it. Changing the look would be its own plan, covering every screen.
2. **Dashboard design.** You said you would give one. If you have it, send it and I will match it. If not, I build it from the spend card, button and rows in `design-reference.png`.

## Decisions

- **Dashboard, top to bottom:**
  - Spend card: "December spend", number of orders, total, "£14 left before your limit", progress bar, and a badge ("On track", "Nearly there" from 80%, "Over limit").
  - One line per category: Takeaways, Shopping, Other. A £0 category is hidden.
  - "Log an order" button.
  - Recent orders: the 10 newest (shop, "Today" or "13 Dec", amount). Older months can appear here; the totals are this month only.
  - Sign out stays at the bottom until Settings exists.
- **No limit yet** (the onboarding limit screen is not built): no bar or badge, just "No limit set yet". Mock data uses £150.
- **Log an order sheet:**
  - Shop chips from the list in AGENTS.md, plus "Other" with a text field.
  - Category is chosen from the shop and can be changed. "Other" starts as `other`.
  - Amount: whole pence, read from the text without floats. Must be above £0.
  - Date is now. No date field (AGENTS.md: shop, amount, save).
  - Same shop, amount and day already there: the sheet says "Looks like you already added this. Add it again?" with a button to confirm.
- **States:** loading, empty ("No orders yet this month"), error with "Try again", and Save disabled while saving.
- **Money:** `£12.50` in the app. The shield drops `.00` ("£86"), as in your examples.
- **Code:** the shop list goes in `src/features/scan/merchants.ts` (the screenshot plan reuses it). Saving and loading go in `src/features/orders/`, behind one interface with a mock version and a Supabase version, so the screens do not change when we connect.
- **Browser testing:** while on mock data, `/dashboard` and `/log-order` open in development without signing in. That door is removed when we connect. Mock orders reset when the page reloads.
- **Shield text:** built from `month_totals()` after saving, and refreshed when the app opens (so it moves on with the month). Cleared on sign out. It does nothing on web and Expo Go. Whether it shows on the iPhone can only be tested after the Apple approvals and plan 08.

## Out of scope

Editing and deleting orders, changing the limit, Settings, the tab bar, "Add from screenshot", choosing a date, paywall.

## Steps

Part A, mock data (browser):

1. Read the Expo Router docs for SDK 58 (sheets). Add the shop list, money formatting and the mock data.
2. Dashboard screen with its four states.
3. Log an order sheet.
4. Check in the browser. **Stop so you can try it.**

Part B, real data (after you approve part A):

5. You run the SQL below (the same as `supabase/setup.sql`).
6. Supabase version: list orders, `month_totals()`, read the limit, insert. Remove the development door.
7. Shield text from the real totals.

No new libraries.

## Database: yes, you need to run SQL

I checked your project today (read-only): `profiles`, `orders`, `subscriptions` and `month_totals()` **do not exist yet**. So there is nothing to migrate: run this whole script once in Supabase → SQL Editor. It is needed from step 5; running it earlier does no harm.

The tables, policies and `month_totals()` are the ones in AGENTS.md. The permissions at the end are extra: without them the app cannot reach the tables.

```sql
begin;

-- Profiles: one row per user, made automatically on sign-up
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nudge_token text unique not null
    default encode(extensions.gen_random_bytes(16), 'hex'),
  monthly_limit_pence integer not null default 0
    check (monthly_limit_pence >= 0),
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
    check (category in ('takeaway', 'shopping', 'other'))
);
create index on public.orders (user_id, ordered_at desc);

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

create policy "own profile" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "own orders" on public.orders for all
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

-- Permissions: what the app may do, on top of row-level security.
-- Signed-out visitors (anon) get nothing.
revoke all on public.profiles, public.orders, public.subscriptions
  from anon, authenticated;

-- Users may read their profile and change only their monthly limit.
-- They cannot set their own nudge_token or delete the row.
grant select on public.profiles to authenticated;
grant update (monthly_limit_pence) on public.profiles to authenticated;

grant select, insert, update, delete on public.orders to authenticated;

grant select on public.subscriptions to authenticated;

-- The trigger function is not for anyone to call directly.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Only signed-in users may ask for their totals.
revoke execute on function public.month_totals() from public, anon;
grant execute on function public.month_totals() to authenticated;

-- Anyone who signed in before these tables existed still gets a profile.
insert into public.profiles (id)
  select id from auth.users
  on conflict (id) do nothing;

commit;
```

## Verification

- Agent: `tsc`, lint, expo-doctor; in a hidden browser: log an order, see totals change, duplicate warning, bad amounts, empty state. I cannot run the SQL or see your database after it.
- You, in the browser (part A): the look, logging a few orders.
- You, after part B: sign in, log an order, see it in Supabase → Table Editor; on the iPhone, the sheet and keyboard.

## AGENTS.md updates

The answer to question 1.

---

## Report (filled in after building)

- What changed:
- What was checked:
- What was not checked / user must test:
- Differences from the plan:
