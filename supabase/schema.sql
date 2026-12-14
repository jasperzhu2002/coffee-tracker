-- Coffee Tracker schema. Run once in the Supabase SQL editor.

create table if not exists brews (
  id            uuid primary key default gen_random_uuid(),
  type          text not null check (type in ('filter', 'espresso')),
  created_at    timestamptz not null default now(),
  grinder       text,
  roaster       text,
  region        text,
  dose_grams    numeric,
  grind_setting text,
  notes         text not null default '',
  -- Type-specific fields (filter: water, blooms, pour…; espresso: yield, shot time…).
  details       jsonb not null default '{}'
);

create index if not exists brews_created_at_idx on brews (created_at desc);

-- RLS on with no policies: the public anon key can't read or write anything.
-- Only the API server, using the secret key, can touch this table.
alter table brews enable row level security;

-- Newer Supabase projects don't expose new tables to the API roles automatically.
-- Grant the server role (used by the secret key) what the API needs; anon/authenticated get nothing.
grant select, insert, update, delete on table public.brews to service_role;
