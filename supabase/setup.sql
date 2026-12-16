-- Steady On database setup. Run once, in the Supabase SQL Editor.
-- Tables, policies and trigger are the ones in AGENTS.md.
-- The "Permissions" part at the end is new: see prompts/06-auth.md.
-- Plan 15 added: orders.category allows 'games', profiles.picked_apps_count and
-- profiles.onboarding_done_at, and the category_limits table.

begin;

-- Profiles: one row per user, made automatically on sign-up
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nudge_token text unique not null
    default encode(extensions.gen_random_bytes(16), 'hex'),
  monthly_limit_pence integer not null default 0
    check (monthly_limit_pence >= 0),
  -- How many apps the user picked (only the count, never names). Plan 15.
  picked_apps_count integer not null default 0
    check (picked_apps_count >= 0),
  -- Set when the user reaches the paywall; decides Home or onboarding. Plan 15.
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

-- Category limits: what the user usually spends a month, and when to nudge them,
-- per category. Whole pence. Saved from the "Add your spending" page. Plan 15.
create table public.category_limits (
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null
    check (category in ('takeaway', 'shopping', 'games')),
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

-- Permissions: what the app may do, on top of row-level security.
-- Signed-out visitors (anon) get nothing.
revoke all on public.profiles, public.orders, public.subscriptions, public.category_limits
  from anon, authenticated;

-- Users may read their profile and change only these columns of it.
-- They cannot set their own nudge_token or delete the row.
grant select on public.profiles to authenticated;
grant update (monthly_limit_pence, picked_apps_count, onboarding_done_at)
  on public.profiles to authenticated;

grant select, insert, update, delete on public.orders to authenticated;

grant select, insert, update, delete on public.category_limits to authenticated;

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
