// Seed a Dev Pulse briefing from a JSON file.
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed.mjs scripts/sample-briefing.json
// The JSON shape must match scripts/sample-briefing.json.

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: node scripts/seed.mjs <briefing-json-path>");
  process.exit(1);
}

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Never commit these keys."
  );
  process.exit(1);
}

const data = JSON.parse(readFileSync(filePath, "utf8"));
if (!data.date || !Array.isArray(data.items)) {
  console.error("Briefing JSON needs a date and an items array.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: briefing, error: briefingError } = await supabase
  .from("briefings")
  .upsert(
    {
      briefing_date: data.date,
      title: data.title ?? "Dev Pulse daily briefing",
      bitcoin_price_usd: data.bitcoin?.price_usd ?? null,
      bitcoin_change_24h: data.bitcoin?.change_24h ?? null,
      bitcoin_summary: data.bitcoin?.summary ?? null,
      tool_of_day: data.tool_of_day ?? null,
    },
    { onConflict: "briefing_date" }
  )
  .select("id, briefing_date")
  .single();

if (briefingError || !briefing) {
  console.error("Briefing upsert failed:", briefingError?.message);
  process.exit(1);
}

const rows = data.items.map((item) => ({
  briefing_id: briefing.id,
  category: item.category,
  title: item.title,
  summary: item.summary,
  why_it_matters: item.why_it_matters ?? "",
  source_name: item.source_name,
  source_url: item.source_url,
  published_at: item.published_at ?? null,
}));

const { error: itemsError } = await supabase
  .from("items")
  .upsert(rows, { onConflict: "source_url,briefing_id" });

if (itemsError) {
  console.error("Items upsert failed:", itemsError.message);
  process.exit(1);
}

console.log(
  `Seeded briefing for ${briefing.briefing_date} with ${rows.length} items` +
    (data.tool_of_day?.name ? ` and tool of the day ${data.tool_of_day.name}.` : ".")
);
