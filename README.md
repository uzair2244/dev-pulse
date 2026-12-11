# Dev Pulse

A daily morning briefing for Uzair, a frontend engineer. Every morning a
scheduled research job seeds Supabase with fresh items, and this app reads
them and shows them in a phone like feed.

## What it covers

1. AI Tools Trending
2. Bitcoin Only, Bitcoin only, no other crypto
3. Freelance Market
4. React Next.js TypeScript Stack
5. AI Agents and Workflow Automation

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Supabase,
lucide-react. No paid services are needed to run it.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the env example and fill in your Supabase values:

```bash
cp .env.example .env.local
```

Env vars:

1. NEXT_PUBLIC_SUPABASE_URL, your Supabase project URL
2. NEXT_PUBLIC_SUPABASE_ANON_KEY, your Supabase anon key, public read only
3. SUPABASE_URL, same project URL, server and seed script only
4. SUPABASE_SERVICE_ROLE_KEY, server and seed script only, never commit it

## Run locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Build

```bash
npm run build
npm run start
```

## Apply the database schema

1. Open your Supabase project, then the SQL editor.
2. Paste the contents of supabase/schema.sql and run it.
3. That creates the briefings and items tables, a dedup index on
   source_url and briefing_id, and public read only row level security.

## Seed a briefing

Seed from a JSON file that matches scripts/sample-briefing.json:

```bash
SUPABASE_URL=https://your-project.supabase.co SUPABASE_SERVICE_ROLE_KEY=your-service-role-key node scripts/seed.mjs scripts/sample-briefing.json
```

The sample file is sample data only. It is useful for testing the seed
script and the app layout, and it must never be presented as a real
briefing.

## How the daily job works

See docs/DAILY_RESEARCH.md for the exact research prompt. The job runs
every day at 07:00 Asia/Karachi. It researches the five categories with
fresh sources, checks the Bitcoin price from a finance source, writes a
JSON file in the same shape as scripts/sample-briefing.json, then runs
the seed script. The app API at app/api/briefing/route.ts returns the
latest briefing from Supabase, grouped by category.

## What happens without Supabase

If the Supabase env vars are missing, the app shows a clearly labelled
sample briefing so the layout can still be checked. If Supabase is
configured but no briefing exists for today yet, the app shows a clear
empty state and says the daily job runs at 07:00 Asia/Karachi. It never
shows sample data as real.

## Design

Futuristic dark theme, near black background, glass cards, aurora
gradient mesh, cyan to purple gradient accents. Mobile first: sticky
header with the date and Good morning Uzair, a bottom tab bar with
Home, AI, Bitcoin, Freelance, and Stack, and large touch targets. On
desktop the feed sits in a centred max width column with the same app
feel. Motion is 200 to 400ms with a spring feel, reduced motion is
respected, and focus states are visible.
