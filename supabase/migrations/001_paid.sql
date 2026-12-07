-- TekGuide paid version: subscriptions, one-device rule, protected content.
-- Only the server functions (service_role) can read or write these tables.
-- Row Level Security is on with no policies, so the public app keys can't touch them.

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text,
  status text not null default 'none',          -- Stripe status: active, trialing, past_due, canceled...
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- One row per user: the login session that is allowed to read content.
create table if not exists public.devices (
  user_id uuid primary key references auth.users (id) on delete cascade,
  session_id text not null,
  claimed_at timestamptz not null default now()
);

-- The content bundle (guides, flowcharts, brands). Uploaded by tools/upload-content.js.
create table if not exists public.app_content (
  id text primary key,
  body jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
alter table public.devices enable row level security;
alter table public.app_content enable row level security;

revoke all on public.subscriptions, public.devices, public.app_content from anon, authenticated;
grant select, insert, update, delete on public.subscriptions, public.devices, public.app_content to service_role;
