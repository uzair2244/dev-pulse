export const CATEGORIES = [
  "AI Tools Trending",
  "Bitcoin Only",
  "Freelance Market",
  "React Next.js TypeScript Stack",
  "AI Agents and Workflow Automation",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface BriefingItem {
  id: string;
  briefing_id: string;
  category: Category;
  title: string;
  summary: string;
  why_it_matters: string;
  source_name: string;
  source_url: string;
  published_at: string | null;
  created_at: string;
}

export interface BitcoinSnapshot {
  price_usd: number | null;
  change_24h: number | null;
  summary: string;
}

export interface ToolOfDay {
  name: string;
  url: string;
  tagline: string;
  replaces: string;
  prompt: string;
  setup_steps: string[];
  time_saved: string;
  tested_note: string;
}

export interface Briefing {
  id: string;
  briefing_date: string;
  title: string;
  created_at: string;
  bitcoin: BitcoinSnapshot | null;
  tool_of_day: ToolOfDay | null;
}

export type BriefingSource = "supabase" | "sample";

export interface BriefingResponse {
  source: BriefingSource;
  isSample: boolean;
  briefing: Briefing | null;
  items: BriefingItem[];
  grouped: Partial<Record<Category, BriefingItem[]>>;
}

export interface SeedBriefingJson {
  date: string;
  title: string;
  bitcoin: BitcoinSnapshot;
  tool_of_day?: ToolOfDay;
  items: Array<{
    category: Category;
    title: string;
    summary: string;
    why_it_matters: string;
    source_name: string;
    source_url: string;
    published_at?: string;
  }>;
}
