"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarClock, Inbox, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import BottomNav, { type TabId } from "@/components/BottomNav";
import CategoryChip from "@/components/CategoryChip";
import BriefingCard from "@/components/BriefingCard";
import BitcoinCard from "@/components/BitcoinCard";
import { CATEGORIES, type BriefingResponse, type Category } from "@/lib/types";
import { categoryMeta } from "@/lib/categories";

const SLUGS: Record<string, TabId> = {
  all: "all",
  "ai-tools": "AI Tools Trending",
  bitcoin: "Bitcoin Only",
  freelance: "Freelance Market",
  stack: "React Next.js TypeScript Stack",
  agents: "AI Agents and Workflow Automation",
};

const SLUG_BY_TAB: Record<TabId, string> = {
  all: "all",
  "AI Tools Trending": "ai-tools",
  "Bitcoin Only": "bitcoin",
  "Freelance Market": "freelance",
  "React Next.js TypeScript Stack": "stack",
  "AI Agents and Workflow Automation": "agents",
};

function Feed() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [data, setData] = useState<BriefingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const active: TabId = useMemo(() => {
    const slug = searchParams.get("category") ?? "all";
    return SLUGS[slug] ?? "all";
  }, [searchParams]);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/briefing", { cache: "no-store" });
      if (!res.ok) throw new Error("Briefing request failed");
      const json = (await res.json()) as BriefingResponse;
      setData(json);
    } catch {
      setError("Could not load the briefing. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setTab = useCallback(
    (tab: TabId) => {
      const params = new URLSearchParams(searchParams.toString());
      if (tab === "all") params.delete("category");
      else params.set("category", SLUG_BY_TAB[tab]);
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams]
  );

  const visibleItems = useMemo(() => {
    if (!data) return [];
    if (active === "all") return data.items;
    return data.grouped[active] ?? [];
  }, [data, active]);

  const showBitcoin =
    (active === "all" || active === "Bitcoin Only") && data?.briefing;

  return (
    <div className="aurora-bg relative min-h-dvh">
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-violet-500/15 blur-[100px]"
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
        <Header
          briefingDate={data?.briefing?.briefing_date ?? null}
          isSample={data?.isSample ?? false}
          onRefresh={() => load(true)}
          refreshing={refreshing}
        />

        <main className="flex-1 px-4 pb-32 pt-5 sm:px-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
              <Loader2 size={28} className="animate-spin text-cyan-300" aria-hidden="true" />
              <p className="text-sm">Loading today&apos;s briefing...</p>
            </div>
          ) : error ? (
            <div className="glass-card rounded-3xl p-6 text-center">
              <p className="mb-4 text-base font-semibold text-slate-100">{error}</p>
              <button
                type="button"
                onClick={() => load(true)}
                className="min-h-11 rounded-full bg-cyan-400 px-6 text-sm font-semibold text-black transition-all duration-300 hover:shadow-[0_0_24px_rgba(0,240,255,0.35)] active:scale-95"
              >
                Try again
              </button>
            </div>
          ) : !data?.briefing ? (
            <div className="glass-card animate-rise rounded-3xl p-6 text-center sm:p-8">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 border border-cyan-400/20">
                <CalendarClock size={26} className="text-cyan-300" aria-hidden="true" />
              </span>
              <h2 className="mb-2 text-xl font-bold text-slate-100">
                No briefing for today yet
              </h2>
              <p className="mx-auto mb-2 max-w-sm text-sm leading-relaxed text-slate-400">
                The daily research job runs at 07:00 Asia/Karachi and seeds
                today&apos;s briefing. Please check back after that time.
              </p>
              <p className="text-xs text-slate-500">
                Source: Supabase. No sample data is shown here.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-100">
                  {active === "all"
                    ? "Today&apos;s briefing"
                    : categoryMeta(active as Category).id}
                </h2>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400">
                  {data.source === "supabase" ? "Live from Supabase" : "Sample data"}
                </span>
              </div>

              <div
                className="mb-5 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                role="group"
                aria-label="Filter by category"
              >
                <CategoryChip
                  category="all"
                  active={active === "all"}
                  onSelect={setTab}
                />
                {CATEGORIES.map((cat) => (
                  <CategoryChip
                    key={cat}
                    category={cat}
                    active={active === cat}
                    onSelect={setTab}
                  />
                ))}
              </div>

              {showBitcoin && (
                <div className="mb-4">
                  <BitcoinCard
                    bitcoin={data.briefing.bitcoin}
                    isSample={data.isSample}
                  />
                </div>
              )}

              {visibleItems.length === 0 ? (
                <div className="glass-card rounded-3xl p-6 text-center">
                  <Inbox size={26} className="mx-auto mb-3 text-slate-500" aria-hidden="true" />
                  <p className="text-sm text-slate-400">
                    Nothing in this section today. Try another section.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {visibleItems.map((item, i) => (
                    <BriefingCard key={item.id} item={item} index={i} />
                  ))}
                </div>
              )}

              <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">
                Briefing for {data.briefing.briefing_date}. Items link out to
                their original sources. Bitcoin means Bitcoin only.
              </p>
            </>
          )}
        </main>

        <BottomNav active={active} onChange={setTab} />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#050505] text-slate-400">
          <Loader2 size={28} className="animate-spin text-cyan-300" aria-hidden="true" />
        </div>
      }
    >
      <Feed />
    </Suspense>
  );
}
