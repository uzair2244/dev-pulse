-- Dev Pulse schema. Run this in the Supabase SQL editor.
-- One briefing per day, many items per briefing.

create extension if not exists "pgcrypto";

create table if not exists public.briefings (
  id uuid primary key default gen_random_uuid(),
  briefing_date date not null unique,
  title text not null,
  bitcoin_price_usd numeric,
  bitcoin_change_24h numeric,
  bitcoin_summary text,
  tool_of_day jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  briefing_id uuid not null references public.briefings (id) on delete cascade,
  category text not null check (category in (
    'AI Tools Trending',
    'Bitcoin Only',
    'Freelance Market',
    'React Next.js TypeScript Stack',
    'AI Agents and Workflow Automation'
  )),
  title text not null,
  summary text not null,
  why_it_matters text not null default '',
  source_name text not null,
  source_url text not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- Dedup: the same source link is stored only once per briefing.
create unique index if not exists items_source_url_briefing_id_unique
  on public.items (source_url, briefing_id);

create index if not exists items_briefing_id_idx
  on public.items (briefing_id);

create index if not exists items_category_idx
  on public.items (category);

-- Public read only. Only the service role key can write.
alter table public.briefings enable row level security;
alter table public.items enable row level security;

drop policy if exists "briefings public read" on public.briefings;
create policy "briefings public read"
  on public.briefings for select
  to anon, authenticated
  using (true);

drop policy if exists "items public read" on public.items;
create policy "items public read"
  on public.items for select
  to anon, authenticated
  using (true);
