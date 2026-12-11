import type {
  BitcoinSnapshot,
  BriefingItem,
  Category,
  ToolOfDay,
} from "@/lib/types";

export interface HistoryBriefing {
  id: string;
  briefing_date: string;
  title: string;
  created_at: string;
  bitcoin: BitcoinSnapshot | null;
  tool_of_day: ToolOfDay | null;
  items: BriefingItem[];
  counts: Partial<Record<Category, number>>;
}

export interface HistoryResponse {
  source: "supabase";
  message: string | null;
  briefings: HistoryBriefing[];
}

export async function fetchHistory(): Promise<HistoryResponse> {
  const res = await fetch("/api/history", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("History request failed");
  }
  return (await res.json()) as HistoryResponse;
}
