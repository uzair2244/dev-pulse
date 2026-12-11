import { NextResponse, connection } from "next/server";
import { getServerSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { getSampleBriefing } from "@/lib/sample";
import type {
  Briefing,
  BriefingItem,
  BriefingResponse,
  Category,
  ToolOfDay,
} from "@/lib/types";
import { CATEGORIES } from "@/lib/types";

interface BriefingRow {
  id: string;
  briefing_date: string;
  title: string;
  created_at: string;
  bitcoin_price_usd: number | null;
  bitcoin_change_24h: number | null;
  bitcoin_summary: string | null;
  tool_of_day: ToolOfDay | null;
}

interface ItemRow {
  id: string;
  briefing_id: string;
  category: string;
  title: string;
  summary: string;
  why_it_matters: string;
  source_name: string;
  source_url: string;
  published_at: string | null;
  created_at: string;
}

export async function GET(): Promise<NextResponse<BriefingResponse>> {
  // Wait for the request so this route is never prerendered or cached.
  await connection();
  if (!isSupabaseConfigured()) {
    return NextResponse.json(getSampleBriefing());
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json(getSampleBriefing());
  }

  const { data: briefingRows, error: briefingError } = await supabase
    .from("briefings")
    .select(
      "id, briefing_date, title, created_at, bitcoin_price_usd, bitcoin_change_24h, bitcoin_summary, tool_of_day"
    )
    .order("briefing_date", { ascending: false })
    .limit(1);

  if (briefingError || !briefingRows || briefingRows.length === 0) {
    const empty: BriefingResponse = {
      source: "supabase",
      isSample: false,
      briefing: null,
      items: [],
      grouped: {},
    };
    return NextResponse.json(empty);
  }

  const row = briefingRows[0] as BriefingRow;
  const briefing: Briefing = {
    id: row.id,
    briefing_date: row.briefing_date,
    title: row.title,
    created_at: row.created_at,
    bitcoin:
      row.bitcoin_price_usd === null && row.bitcoin_change_24h === null
        ? null
        : {
            price_usd: row.bitcoin_price_usd,
            change_24h: row.bitcoin_change_24h,
            summary: row.bitcoin_summary ?? "",
          },
    tool_of_day: row.tool_of_day ?? null,
  };

  const { data: itemRows, error: itemError } = await supabase
    .from("items")
    .select(
      "id, briefing_id, category, title, summary, why_it_matters, source_name, source_url, published_at, created_at"
    )
    .eq("briefing_id", row.id)
    .order("created_at", { ascending: true });

  if (itemError || !itemRows) {
    const empty: BriefingResponse = {
      source: "supabase",
      isSample: false,
      briefing,
      items: [],
      grouped: {},
    };
    return NextResponse.json(empty);
  }

  const items: BriefingItem[] = (itemRows as ItemRow[])
    .filter((r) => (CATEGORIES as readonly string[]).includes(r.category))
    .map((r) => ({
      id: r.id,
      briefing_id: r.briefing_id,
      category: r.category as Category,
      title: r.title,
      summary: r.summary,
      why_it_matters: r.why_it_matters,
      source_name: r.source_name,
      source_url: r.source_url,
      published_at: r.published_at,
      created_at: r.created_at,
    }));

  const grouped: BriefingResponse["grouped"] = {};
  for (const it of items) {
    const list = grouped[it.category] ?? [];
    list.push(it);
    grouped[it.category] = list;
  }

  return NextResponse.json({
    source: "supabase",
    isSample: false,
    briefing,
    items,
    grouped,
  });
}
