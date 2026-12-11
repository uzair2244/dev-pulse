# Daily research job

Run every day at 07:00 Asia/Karachi. The job researches, writes a briefing
JSON file, then seeds Supabase. The app reads only from Supabase.

## Exact research prompt for the Muse schedule job

Use this prompt word for word, with today as the briefing date.

> You are researching today morning briefing for Dev Pulse, a daily
> briefing for Uzair, a frontend engineer in Lahore, Pakistan. Today is
> the briefing date. Research only fresh items, published in the last
> 24 hours where possible, and never older than 3 days unless it is a
> major release. Use live web search and open the source pages to check
> each claim before you include it.
>
> Cover exactly these five categories, with 2 to 3 items per category:
>
> 1. AI Tools Trending. New AI tools, trending AI products, and major
>    model or tool updates. Prefer tools a frontend engineer would
>    actually use.
> 2. Bitcoin Only. Bitcoin price in US dollars and the 24 hour change
>    from a finance source, plus 2 items about Bitcoin market mood,
>    momentum, or major news. Bitcoin only. Do not include any other
>    crypto, token, or coin.
> 3. Freelance Market. Freelance demand, rates, and hiring trends for
>    developers, with a focus on React, Next.js, and AI work.
> 4. React Next.js TypeScript Stack. New releases, breaking changes,
>    and important updates in React, Next.js, or TypeScript.
> 5. AI Agents and Workflow Automation. New agent tools, browser
>    automation, and real workflow automation people are shipping.
>
> Rules:
>
> 1. Every item needs a real source name and a real source URL you
>    opened. Never invent a source, a price, or a quote.
> 2. Bitcoin price and 24 hour change must come from a finance source
>    you checked today. If you cannot verify the price, set price_usd
>    and change_24h to null and say so in the summary.
> 3. Each item needs a short summary in plain language and one line
>    on why it matters to Uzair specifically.
> 4. Keep summaries short. No item summary over 40 words.
> 5. Check the briefing for yesterday in Supabase first, if you can,
>    and do not repeat its items. A new angle on the same story is
>    allowed only if the news itself is new.
> 6. Write the result as JSON matching scripts/sample-briefing.json
>    exactly: date, title, bitcoin with price_usd, change_24h, and
>    summary, and items with category, title, summary, why_it_matters,
>    source_name, source_url, and published_at where known. Use the
>    exact category names from that file.
> 7. Save the JSON to a dated file, then run the seed script with
>    SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from the secure store.
>    Never print the keys, and never put them in the JSON file.
> 8. After seeding, confirm how many items were stored and the
>    briefing date. If the seed fails, report the error and do not
>    claim the briefing is live.

## Seed command

SUPABASE_URL set in the environment, SUPABASE_SERVICE_ROLE_KEY set in
the environment, then:

node scripts/seed.mjs scripts/briefing-YYYY-MM-DD.json

## What the job must never do

1. Never seed sample data as a real briefing.
2. Never include any crypto other than Bitcoin.
3. Never present a price it did not verify today.
4. Never repeat yesterday briefing items as new.
