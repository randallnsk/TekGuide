-- My Building (optional): what a user saves about the buildings they work in.
-- Same lockdown as 001: only the server functions can read or write these tables.

create table if not exists public.building_records (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  body jsonb,                                   -- null once deleted
  t bigint not null,                            -- when the phone last changed it (ms)
  deleted boolean not null default false,
  primary key (user_id, id)
);

create table if not exists public.building_photos (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  data text not null,                           -- small JPEG as a data: URL, shrunk on the phone
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.building_records enable row level security;
alter table public.building_photos enable row level security;
revoke all on public.building_records, public.building_photos from anon, authenticated;
grant select, insert, update, delete on public.building_records, public.building_photos to service_role;
