-- Steady On database setup. Run once, in the Supabase SQL Editor.
-- Tables, policies and trigger are the ones in AGENTS.md.
-- The "Permissions" part at the end is new: see prompts/06-auth.md.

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
    check (source in ('manual', 'screenshot'))
);
create index on public.orders (user_id, ordered_at desc);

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

-- Anyone who signed in before these tables existed still gets a profile.
insert into public.profiles (id)
  select id from auth.users
  on conflict (id) do nothing;

commit;
