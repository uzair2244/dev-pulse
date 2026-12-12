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
    'AI Agents and Workflow Automation',
    'DevOps and Cloud',
    'Mobile Development',
    'UI and UX Design',
    'Remote Jobs'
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

-- Auth, interests, and per topic personalisation.
-- Research scales in phases: the morning job researches per topic,
-- never per user, and only topics users actually picked.

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  tagline text not null default '',
  sort_order integer not null default 0,
  is_core boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_topics (
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id uuid not null references public.topics (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

insert into public.topics (slug, name, tagline, sort_order, is_core) values
  ('ai-tools', 'AI Tools Trending', 'New AI tools and what is trending right now', 10, true),
  ('bitcoin', 'Bitcoin Only', 'Bitcoin price, momentum, and market mood', 20, true),
  ('freelance', 'Freelance Market', 'Rates, demand, and where clients are hiring', 30, true),
  ('stack', 'React Next.js TypeScript Stack', 'Releases and changes in your core stack', 40, true),
  ('agents', 'AI Agents and Workflow Automation', 'Agents and automation people are building with', 50, true),
  ('devops', 'DevOps and Cloud', 'Hosting, deploys, cloud tools, and reliability', 60, false),
  ('mobile', 'Mobile Development', 'React Native, Expo, iOS, and Android changes', 70, false),
  ('ui-ux', 'UI and UX Design', 'Interface design, systems, and product craft', 80, false),
  ('remote-jobs', 'Remote Jobs', 'Remote roles, hiring signals, and where to apply', 90, false)
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  sort_order = excluded.sort_order,
  is_core = excluded.is_core;

create index if not exists topics_sort_order_idx
  on public.topics (sort_order);

create index if not exists user_topics_topic_id_idx
  on public.user_topics (topic_id);

alter table public.topics enable row level security;
alter table public.profiles enable row level security;
alter table public.user_topics enable row level security;

drop policy if exists "topics public read" on public.topics;
create policy "topics public read"
  on public.topics for select
  to anon, authenticated
  using (true);

drop policy if exists "profiles own read" on public.profiles;
create policy "profiles own read"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles own insert" on public.profiles;
create policy "profiles own insert"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles own update" on public.profiles;
create policy "profiles own update"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "user topics own read" on public.user_topics;
create policy "user topics own read"
  on public.user_topics for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user topics own insert" on public.user_topics;
create policy "user topics own insert"
  on public.user_topics for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user topics own delete" on public.user_topics;
create policy "user topics own delete"
  on public.user_topics for delete
  to authenticated
  using (auth.uid() = user_id);

-- Create a profile row when a user signs up. The app also upserts on
-- first sign in, which covers accounts older than this trigger.
create or replace function public.handle_new_dev_pulse_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_dev_pulse on auth.users;
create trigger on_auth_user_created_dev_pulse
  after insert on auth.users
  for each row execute function public.handle_new_dev_pulse_user();

insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- Free plan topic limit, enforced in the database, not only in the UI.
-- Pro users are unlimited. Onboarding saves by deleting then inserting,
-- so the per row count check never blocks a valid save of 3 or fewer.
create or replace function public.enforce_topic_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_plan text;
  pick_count int;
begin
  select plan into user_plan from public.profiles where id = new.user_id;
  if coalesce(user_plan, 'free') = 'pro' then
    return new;
  end if;
  select count(*) into pick_count
  from public.user_topics
  where user_id = new.user_id;
  if pick_count >= 3 then
    raise exception 'Free plan allows up to 3 topics';
  end if;
  return new;
end;
$$;

drop trigger if exists user_topics_limit on public.user_topics;
create trigger user_topics_limit
before insert on public.user_topics
for each row execute function public.enforce_topic_limit();
