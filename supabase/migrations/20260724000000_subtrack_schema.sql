-- SubTrack production schema
-- Apply with the Supabase CLI or paste into the Supabase SQL editor.

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  monthly_budget numeric(12,2) not null default 500 check (monthly_budget >= 0),
  default_currency text not null default 'USD' check (default_currency in ('USD','EUR','GBP','CAD','AUD')),
  renewal_reminders boolean not null default true,
  trial_reminders boolean not null default true,
  weekly_digest boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  type text not null check (type in ('credit_card','debit_card','paypal','bank','other')),
  last_four text null check (last_four is null or last_four ~ '^[0-9]{4}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  category text not null,
  price numeric(12,2) not null check (price > 0),
  currency text not null default 'USD' check (currency in ('USD','EUR','GBP','CAD','AUD')),
  billing_frequency text not null check (billing_frequency in ('weekly','monthly','quarterly','semiannual','yearly','custom')),
  custom_interval_days integer null check (custom_interval_days is null or custom_interval_days > 0),
  start_date date not null,
  renewal_date date not null,
  trial_end_date date null,
  status text not null default 'active' check (status in ('active','trial','paused','canceled')),
  payment_method text not null default '',
  website text not null default '',
  notes text not null default '',
  reminder_days integer not null default 3 check (reminder_days between 0 and 90),
  canceled_at date null,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  constraint custom_interval_required check (
    billing_frequency <> 'custom' or custom_interval_days is not null
  )
);

create table public.payment_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'USD',
  paid_at timestamptz not null,
  source text not null default 'scheduled' check (source in ('scheduled','manual','imported')),
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  kind text not null check (kind in ('renewal','trial')),
  remind_at timestamptz not null,
  read_at timestamptz null,
  dismissed_at timestamptz null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table public.price_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  old_price numeric(12,2) null,
  new_price numeric(12,2) not null check (new_price > 0),
  currency text not null default 'USD',
  changed_at timestamptz not null default timezone('utc'::text, now())
);

create table public.savings_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid null references public.subscriptions(id) on delete set null,
  action text not null check (action in ('canceled','downgraded','negotiated','paused')),
  monthly_amount_saved numeric(12,2) not null check (monthly_amount_saved >= 0),
  occurred_at date not null default current_date,
  notes text not null default '',
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index subscriptions_user_id_idx on public.subscriptions(user_id);
create index subscriptions_renewal_date_idx on public.subscriptions(user_id, renewal_date);
create index payment_history_subscription_idx on public.payment_history(subscription_id, paid_at desc);
create index reminders_user_due_idx on public.reminders(user_id, remind_at);
create index price_history_subscription_idx on public.price_history(subscription_id, changed_at desc);
create index savings_actions_user_date_idx on public.savings_actions(user_id, occurred_at desc);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

create trigger payment_methods_set_updated_at
before update on public.payment_methods
for each row execute procedure public.set_updated_at();

create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute procedure public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.payment_methods enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_history enable row level security;
alter table public.reminders enable row level security;
alter table public.price_history enable row level security;
alter table public.savings_actions enable row level security;

create policy "profiles_own_rows" on public.profiles
for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "payment_methods_own_rows" on public.payment_methods
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "subscriptions_own_rows" on public.subscriptions
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "payment_history_own_rows" on public.payment_history
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "reminders_own_rows" on public.reminders
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "price_history_own_rows" on public.price_history
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "savings_actions_own_rows" on public.savings_actions
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant usage on schema public to anon, authenticated;
grant all on public.profiles to authenticated;
grant all on public.payment_methods to authenticated;
grant all on public.subscriptions to authenticated;
grant all on public.payment_history to authenticated;
grant all on public.reminders to authenticated;
grant all on public.price_history to authenticated;
grant all on public.savings_actions to authenticated;
