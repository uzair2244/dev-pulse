import type { Briefing, BriefingItem, BriefingResponse } from "./types";
import { FALLBACK_TOPICS } from "./categories";

function todayInKarachi(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function item(
  id: string,
  category: BriefingItem["category"],
  title: string,
  summary: string,
  why_it_matters: string,
  source_name: string,
  source_url: string
): BriefingItem {
  return {
    id,
    briefing_id: "sample-briefing",
    category,
    title,
    summary,
    why_it_matters,
    source_name,
    source_url,
    published_at: null,
    created_at: new Date().toISOString(),
  };
}

export function getSampleBriefing(): BriefingResponse {
  const date = todayInKarachi();
  const briefing: Briefing = {
    id: "sample-briefing",
    briefing_date: date,
    title: "Dev Pulse sample briefing",
    created_at: new Date().toISOString(),
    bitcoin: {
      price_usd: 97450,
      change_24h: 2.4,
      summary:
        "Sample snapshot only. Bitcoin is shown near 97,450 dollars, up 2.4 percent over the last 24 hours, with steady trading volume and a calm market mood.",
    },
    tool_of_day: {
      name: "Sample tool",
      url: "https://example.com/sample-tool",
      tagline:
        "Sample tool. Describe a UI and get React code back.",
      replaces:
        "Sample task. Hand building a landing page section from scratch.",
      prompt:
        "Sample prompt. Build a clean hero section for a portfolio in React and Tailwind CSS.",
      setup_steps: [
        "Open the sample tool site",
        "Paste the prompt above",
        "Copy the code into your project",
      ],
      time_saved: "About 30 minutes on a sample UI section",
      tested_note:
        "Sample tool. Not a real tool, shown only when Supabase is not connected.",
    },
  };

  const items: BriefingItem[] = [
    item(
      "sample-ai-1",
      "AI Tools Trending",
      "Sample: a new AI coding assistant is trending with frontend teams",
      "Sample item. A new AI coding assistant release is getting attention from frontend teams for faster code review and cleaner pull request summaries.",
      "If it holds up in real projects, it could save time on review work every day.",
      "Sample source",
      "https://example.com/sample-ai-coding-assistant"
    ),
    item(
      "sample-ai-2",
      "AI Tools Trending",
      "Sample: AI image and video tools add faster editing workflows",
      "Sample item. New updates to popular AI image and video tools focus on faster editing, better prompt control, and simpler exports for short form content.",
      "Useful if you make video content or product visuals alongside client work.",
      "Sample source",
      "https://example.com/sample-ai-media-tools"
    ),
    item(
      "sample-btc-1",
      "Bitcoin Only",
      "Sample: Bitcoin holds above a key level as traders watch volume",
      "Sample item. Bitcoin is holding near its recent range while traders watch volume and exchange flows for the next move.",
      "A calm range means no rush. Watch volume before any big decision.",
      "Sample source",
      "https://example.com/sample-bitcoin-range"
    ),
    item(
      "sample-btc-2",
      "Bitcoin Only",
      "Sample: long term holders keep adding in small amounts",
      "Sample item. On chain data in this sample shows long term holders adding in small amounts instead of selling into strength.",
      "Steady accumulation is a calmer signal than short term price noise.",
      "Sample source",
      "https://example.com/sample-bitcoin-holders"
    ),
    item(
      "sample-freelance-1",
      "Freelance Market",
      "Sample: demand rises for React and Next.js freelance work",
      "Sample item. Job boards in this sample show more short term React and Next.js projects, with clients asking for fast delivery and clean design systems.",
      "Good timing to update your portfolio and raise your rate for short projects.",
      "Sample source",
      "https://example.com/sample-freelance-react-demand"
    ),
    item(
      "sample-freelance-2",
      "Freelance Market",
      "Sample: AI automation gigs pay more than basic website builds",
      "Sample item. Listings in this sample show AI automation and workflow projects paying more than basic website builds, with longer engagements.",
      "Your AI automation focus lines up with the higher paying work right now.",
      "Sample source",
      "https://example.com/sample-freelance-ai-rates"
    ),
    item(
      "sample-stack-1",
      "React Next.js TypeScript Stack",
      "Sample: Next.js ships performance fixes for large apps",
      "Sample item. A new Next.js release in this sample focuses on faster builds, smaller bundles, and smoother routing for large apps.",
      "Worth a quick look before your next upgrade so nothing breaks in production.",
      "Sample source",
      "https://example.com/sample-nextjs-release"
    ),
    item(
      "sample-stack-2",
      "React Next.js TypeScript Stack",
      "Sample: TypeScript adds stricter checks that catch common bugs",
      "Sample item. A TypeScript update in this sample adds stricter checks that catch common mistakes with async data and form state.",
      "Turning the new checks on early saves debugging time later.",
      "Sample source",
      "https://example.com/sample-typescript-update"
    ),
    item(
      "sample-agents-1",
      "AI Agents and Workflow Automation",
      "Sample: browser agents now handle multi step research tasks",
      "Sample item. New browser agent demos in this sample show agents doing multi step research, filling forms, and summarising results with less hand holding.",
      "This is close to the automation work you already do for clients.",
      "Sample source",
      "https://example.com/sample-browser-agents"
    ),
    item(
      "sample-agents-2",
      "AI Agents and Workflow Automation",
      "Sample: small teams ship AI workflows that replace manual ops",
      "Sample item. Small teams in this sample are shipping AI workflows that replace manual data entry, inbox triage, and reporting.",
      "A strong case study angle for your next PandaTech outreach.",
      "Sample source",
      "https://example.com/sample-ai-workflows"
    ),
  ];

  const grouped: BriefingResponse["grouped"] = {};
  for (const it of items) {
    const list = grouped[it.category] ?? [];
    list.push(it);
    grouped[it.category] = list;
  }

  return { source: "sample", isSample: true, briefing, items, grouped, topics: FALLBACK_TOPICS };
}
