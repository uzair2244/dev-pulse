import { NextResponse, connection } from "next/server";
import { getServerSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type {
  BriefingItem,
  Category,
  ToolOfDay,
} from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import type { HistoryBriefing, HistoryResponse } from "@/lib/history";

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

const MAX_BRIEFINGS = 30;

export async function GET(): Promise<NextResponse<HistoryResponse>> {
  // Wait for the request so this route is never prerendered or cached.
  await connection();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      source: "supabase",
      message:
        "History is not available yet. Connect Supabase to see past briefings.",
      briefings: [],
    });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({
      source: "supabase",
      message:
        "History is not available yet. Connect Supabase to see past briefings.",
      briefings: [],
    });
  }

  const { data: briefingRows, error: briefingError } = await supabase
    .from("briefings")
    .select(
      "id, briefing_date, title, created_at, bitcoin_price_usd, bitcoin_change_24h, bitcoin_summary, tool_of_day"
    )
    .order("briefing_date", { ascending: false })
    .limit(MAX_BRIEFINGS);

  if (briefingError || !briefingRows || briefingRows.length === 0) {
    return NextResponse.json({
      source: "supabase",
      message: "No past briefings yet. The first briefing will appear here once the daily job has run.",
      briefings: [],
    });
  }

  const rows = briefingRows as BriefingRow[];
  const ids = rows.map((r) => r.id);

  const { data: itemRows, error: itemError } = await supabase
    .from("items")
    .select(
      "id, briefing_id, category, title, summary, why_it_matters, source_name, source_url, published_at, created_at"
    )
    .in("briefing_id", ids)
    .order("created_at", { ascending: true });

  const itemsByBriefing = new Map<string, BriefingItem[]>();
  if (!itemError && itemRows) {
    for (const r of itemRows as ItemRow[]) {
      if (!(CATEGORIES as readonly string[]).includes(r.category)) continue;
      const item: BriefingItem = {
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
      };
      const list = itemsByBriefing.get(r.briefing_id) ?? [];
      list.push(item);
      itemsByBriefing.set(r.briefing_id, list);
    }
  }

  const briefings: HistoryBriefing[] = rows.map((row) => {
    const items = itemsByBriefing.get(row.id) ?? [];
    const counts: Partial<Record<Category, number>> = {};
    for (const item of items) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return {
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
      items,
      counts,
    };
  });

  return NextResponse.json({
    source: "supabase",
    message: null,
    briefings,
  });
}
