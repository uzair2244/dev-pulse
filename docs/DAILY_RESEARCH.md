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
>    summary, tool_of_day with name, url, tagline, replaces, prompt,
>    setup_steps, time_saved, and tested_note, and items with
>    category, title, summary, why_it_matters, source_name,
>    source_url, and published_at where known. Use the exact category
>    names from that file.
> 7. Save the JSON to a dated file, then run the seed script with
>    SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from the secure store.
>    Never print the keys, and never put them in the JSON file.
> 8. After seeding, confirm how many items were stored and the
>    briefing date. If the seed fails, report the error and do not
>    claim the briefing is live.

## Tool of the day

One tool per briefing, never more. Pick a real AI tool that is
trending and genuinely useful for a React or Next.js developer or a
freelancer. Open its real site or docs page and use the real URL.
Write the prompt yourself from what the tool actually does, so the
prompt works if the reader pastes it in as written.

Rules:

1. One tool per day. Never list several tools in one briefing.
2. The tool must be real and tested. Say in tested_note what real
   task it was checked against, for example a pricing section built
   with it and pulled into a Next.js app.
3. Write what manual task it replaces in plain words, the exact
   prompt to use, and short setup steps that follow the real
   workflow on the tool site.
4. State time saved honestly, for example about an hour on a
   typical UI section. Never promise a saving you cannot stand
   behind.
5. Check the past briefings in Supabase first and never repeat a
   tool from a past briefing.
6. Never invent a capability, a feature, or a price. If you did
   not see it on the real site or in its docs, leave it out.

## Seed command

SUPABASE_URL set in the environment, SUPABASE_SERVICE_ROLE_KEY set in
the environment, then:

node scripts/seed.mjs scripts/briefing-YYYY-MM-DD.json

## What the job must never do

1. Never seed sample data as a real briefing.
2. Never include any crypto other than Bitcoin.
3. Never present a price it did not verify today.
4. Never repeat yesterday briefing items as new.
5. Never repeat a tool of the day from a past briefing.
6. Never list several tools in one briefing.
7. Never invent a tool capability, feature, or price.
8. Never research per user. Research per topic, and only topics
   with subscribers beyond the 5 core topics.

## Per topic research, in phases

Research scales with topics, never with users. One research pass per
topic serves every user who picked that topic, whether that is one
user or one thousand.

Rules:

1. Before researching, read the topics table and the user_topics
   table in Supabase. Work out which topics have at least one
   subscriber.
2. Always research the 5 core topics: AI Tools Trending, Bitcoin
   Only, Freelance Market, React Next.js TypeScript Stack, and AI
   Agents and Workflow Automation. Anonymous visitors read these,
   so they are researched every day even with no subscribers.
3. Research a non core topic only when at least one user picked it.
   The non core topics are DevOps and Cloud, Mobile Development,
   UI and UX Design, and Remote Jobs. A topic nobody picked costs
   nothing that day and is skipped without comment.
4. Research 2 to 3 fresh items per researched topic, with the same
   freshness and source rules as the core prompt above. Tag every
   item with the exact topic name as its category, character for
   character, so the feed grouping and the interest filter match.
5. Dedup against the previous briefing and across topics. The same
   source link appears once in a briefing, under its best fitting
   topic, even if it could sit in two topics.
6. Bitcoin Only stays Bitcoin only, with the verified price and
   24 hour change, exactly as the core prompt says. No other crypto,
   token, or coin enters through any topic.
7. The tool of the day stays global, one per briefing, under the
   tool of the day rules above. It is never per user and never
   repeats a past tool.
8. Phases as users grow: phase one is the 5 core topics plus any
   non core topic with a subscriber. Add a new topic to the topics
   table only when real users ask for it, then it joins the same
   rules. Never research per user, and never write a per user
   summary. Personalisation is the topic selection, assembled when
   the user opens the app.
