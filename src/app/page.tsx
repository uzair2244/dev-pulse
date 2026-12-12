"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarClock, Inbox, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import BottomNav, { type TabId } from "@/components/BottomNav";
import CategoryChip from "@/components/CategoryChip";
import BriefingCard from "@/components/BriefingCard";
import BitcoinCard from "@/components/BitcoinCard";
import ToolOfDayCard from "@/components/ToolOfDayCard";
import {
  CORE_CATEGORIES,
  type BriefingItem,
  type BriefingResponse,
} from "@/lib/types";
import {
  CATEGORY_BY_SLUG,
  SLUG_BY_CATEGORY,
  categoryMeta,
  sortCategories,
} from "@/lib/categories";
import { loadAuthState, type AuthState } from "@/lib/auth";
import Link from "next/link";

const SLUGS: Record<string, TabId> = {
  all: "all",
  ...CATEGORY_BY_SLUG,
};

function Feed() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [data, setData] = useState<BriefingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auth, setAuth] = useState<AuthState | null>(null);
  const chipRowRef = useRef<HTMLDivElement>(null);

  const active: TabId = useMemo(() => {
    const slug = searchParams.get("category") ?? "all";
    return SLUGS[slug] ?? "all";
  }, [searchParams]);

  /*
   * Keep the active chip visible when the tab changes, scrolling the
   * chip row only, never the page. Instant under reduced motion.
   */
  useEffect(() => {
    const row = chipRowRef.current;
    if (!row) return;
    const el = row.querySelector<HTMLElement>(
      `[data-category="${CSS.escape(active)}"]`
    );
    if (!el) return;
    const rowRect = row.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const pad = 16;
    if (
      elRect.left < rowRect.left + pad ||
      elRect.right > rowRect.right - pad
    ) {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      row.scrollTo({
        left:
          row.scrollLeft + (elRect.left - rowRect.left) - pad,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  }, [active]);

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

  useEffect(() => {
    let mounted = true;
    loadAuthState()
      .then((state) => {
        if (mounted) setAuth(state);
      })
      .catch(() => {
        if (mounted) setAuth(null);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const setTab = useCallback(
    (tab: TabId) => {
      const params = new URLSearchParams(searchParams.toString());
      if (tab === "all") params.delete("category");
      else params.set("category", SLUG_BY_CATEGORY[tab] ?? "all");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams]
  );

  const personalised = Boolean(auth && auth.interests.length > 0);

  const visibleCategories = useMemo<string[]>(() => {
    if (!personalised || !auth) return [...CORE_CATEGORIES];
    return sortCategories(
      [...new Set([...auth.interests, "Bitcoin Only"])],
      data?.topics
    );
  }, [auth, data?.topics, personalised]);

  const visibleItems = useMemo(() => {
    if (!data) return [];
    if (!personalised) {
      return data.items.filter((item) =>
        (CORE_CATEGORIES as readonly string[]).includes(item.category)
      );
    }
    return data.items.filter((item) =>
      visibleCategories.includes(item.category)
    );
  }, [data, personalised, visibleCategories]);

  const chipCategories = useMemo<string[]>(() => {
    if (active === "all" || visibleCategories.includes(active)) {
      return visibleCategories;
    }
    return sortCategories([...visibleCategories, active], data?.topics);
  }, [active, data?.topics, visibleCategories]);

  const lead = useMemo(() => {
    if (!data?.briefing || active !== "all") return null;
    if (visibleCategories.includes("AI Tools Trending")) {
      return data.grouped["AI Tools Trending"]?.[0] ?? visibleItems[0] ?? null;
    }
    return visibleItems[0] ?? null;
  }, [data, active, visibleCategories, visibleItems]);

  const freelanceFirst = useMemo(() => {
    if (!data?.briefing || active !== "all") return null;
    if (!visibleCategories.includes("Freelance Market")) return null;
    return data.grouped["Freelance Market"]?.[0] ?? null;
  }, [data, active, visibleCategories]);

  const bitcoinPrice =
    data?.briefing?.bitcoin?.price_usd ?? null;
  const bitcoinChange = data?.briefing?.bitcoin?.change_24h ?? null;

  const sections: Array<{ category: string; items: BriefingItem[] }> =
    useMemo(() => {
      if (!data) return [];
      const cats = active === "all" ? visibleCategories : [active];
      return cats.map((category) => ({
        category,
        items: (data.grouped[category] ?? []).filter(
          (item) => item.id !== lead?.id
        ),
      }));
    }, [data, active, lead, visibleCategories]);

  const showBitcoinMobile =
    (active === "all" || active === "Bitcoin Only") && data?.briefing;

  const sourceLabel =
    data?.source === "supabase" ? "Live from Supabase" : "Sample data";

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <Header
        briefingDate={data?.briefing?.briefing_date ?? null}
        isSample={data?.isSample ?? false}
        onRefresh={() => load(true)}
        refreshing={refreshing}
        bitcoin={data?.briefing?.bitcoin ?? null}
        itemCount={visibleItems.length}
        sourceLabel={sourceLabel}
      />

      <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-6 sm:px-6 md:pb-16 md:pt-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-steel">
            <Loader2 size={28} className="animate-spin text-signal" aria-hidden="true" />
            <p className="text-sm">Loading today&apos;s briefing...</p>
          </div>
        ) : error ? (
          <div className="border border-rule p-6 text-center">
            <p className="mb-4 text-base font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => load(true)}
              className="min-h-11 bg-signal px-6 text-sm font-semibold text-paper"
            >
              Try again
            </button>
          </div>
        ) : !data?.briefing ? (
          <div className="mx-auto max-w-xl border border-rule p-6 text-center sm:p-8">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border border-rule">
              <CalendarClock size={26} className="text-signal" aria-hidden="true" />
            </span>
            <h2 className="font-display mb-2 text-2xl font-bold">
              No briefing for today yet
            </h2>
            <p className="mx-auto mb-2 max-w-sm text-sm leading-relaxed text-steel">
              The daily research job runs at 07:00 Asia/Karachi and seeds
              today&apos;s briefing. Please check back after that time.
            </p>
            <p className="text-[13px] text-steel">
              Source: Supabase. No sample data is shown here.
            </p>
          </div>
        ) : (
          <div className="md:grid md:grid-cols-[300px_1fr] md:gap-12">
            {/* Left rail, desktop only */}
            <aside className="hidden md:block">
              <div className="sticky top-36 space-y-8">
                <BitcoinCard
                  bitcoin={data.briefing.bitcoin}
                  isSample={data.isSample}
                />
                <nav aria-label="Briefing sections">
                  <h2 className="font-display mb-3 text-lg font-bold">
                    Sections
                  </h2>
                  <ul>
                    <li>
                      <button
                        type="button"
                        onClick={() => setTab("all")}
                        aria-current={active === "all" ? "page" : undefined}
                        className={`flex w-full min-h-11 items-center justify-between border-l-2 px-3 text-left text-[15px] ${
                          active === "all"
                            ? "border-signal font-semibold text-signal"
                            : "border-transparent text-ink"
                        }`}
                      >
                        All sections
                        <span className="text-[13px] text-steel">
                          {visibleItems.length}
                        </span>
                      </button>
                    </li>
                    {visibleCategories
                      .filter(
                        (cat) =>
                          categoryMeta(cat).isCore ||
                          (data.grouped[cat]?.length ?? 0) > 0
                      )
                      .map((cat) => {
                      const count = data.grouped[cat]?.length ?? 0;
                      const isActive = active === cat;
                      return (
                        <li key={cat}>
                          <button
                            type="button"
                            onClick={() => setTab(cat)}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex w-full min-h-11 items-center justify-between border-l-2 px-3 text-left text-[15px] ${
                              isActive
                                ? "border-signal font-semibold text-signal"
                                : "border-transparent text-ink"
                            }`}
                          >
                            {categoryMeta(cat).short}
                            <span className="text-[13px] text-steel">{count}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
                <p className="border-t border-rule pt-4 text-[13px] leading-relaxed text-steel">
                  {sourceLabel}. Briefing for {data.briefing.briefing_date}.
                  Items link out to their original sources. Bitcoin means
                  Bitcoin only.
                </p>
              </div>
            </aside>

            {/* Main area */}
            <div className="min-w-0">
              {auth && (
                <p className="mb-6 border border-rule bg-wash px-4 py-3 text-sm leading-relaxed">
                  {personalised ? (
                    <>
                      Your briefing is filtered to your topics:{" "}
                      {auth.interests.join(", ")}. Bitcoin and the tool
                      of the day stay in for everyone.{" "}
                      <Link href="/onboarding" className="wire-link font-medium">
                        Edit your topics
                      </Link>
                    </>
                  ) : (
                    <>
                      You are signed in. Pick your topics and this feed
                      will filter itself to them.{" "}
                      <Link href="/onboarding" className="wire-link font-medium">
                        Choose your topics
                      </Link>
                    </>
                  )}
                </p>
              )}
              {/* Category chips, mobile only. The row runs edge to edge
                  with padding inside the scroll area, so the last chip
                  scrolls fully into view with room to spare. */}
              <div
                ref={chipRowRef}
                className="no-scrollbar -mx-4 mb-6 flex snap-x gap-2 overflow-x-auto scroll-px-4 pb-1 pl-4 pt-1 sm:-mx-6 sm:scroll-px-6 sm:pl-6 md:hidden"
                role="group"
                aria-label="Filter by category"
              >
                <CategoryChip
                  category="all"
                  active={active === "all"}
                  onSelect={setTab}
                />
                {chipCategories.map((cat) => (
                  <CategoryChip
                    key={cat}
                    category={cat}
                    active={active === cat}
                    onSelect={setTab}
                  />
                ))}
                {/*
                  Trailing spacer: the end padding of a scroll row is not
                  honoured by every browser, so a real element guarantees
                  the last chip scrolls fully into view with room to spare.
                */}
                <span aria-hidden="true" className="w-4 shrink-0 sm:w-6" />
              </div>

              {/* Bitcoin panel, mobile only */}
              {showBitcoinMobile && (
                <div className="mb-8 md:hidden">
                  <BitcoinCard
                    bitcoin={data.briefing.bitcoin}
                    isSample={data.isSample}
                  />
                </div>
              )}

              {/* Today in one minute, all sections view only */}
              {active === "all" && (lead || freelanceFirst || bitcoinPrice !== null) && (
                <div className="mb-8 border border-rule">
                  <p className="font-display border-b border-rule px-4 py-2.5 text-base font-bold">
                    Today in one minute
                  </p>
                  <ul>
                    {lead && (
                      <li className="border-b border-rule px-4 py-3 last:border-b-0">
                        <span className="mr-2 text-[13px] font-semibold text-signal">
                          {lead.category === "AI Tools Trending"
                            ? "Top AI story"
                            : `${categoryMeta(lead.category).short} story`}
                        </span>
                        {lead.source_url && lead.source_url !== "#" ? (
                          <a
                            href={lead.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wire-link text-[15px] font-medium"
                          >
                            {lead.title}
                          </a>
                        ) : (
                          <span className="text-[15px] font-medium">
                            {lead.title}
                          </span>
                        )}
                      </li>
                    )}
                    {bitcoinPrice !== null && (
                      <li className="border-b border-rule px-4 py-3 last:border-b-0">
                        <span className="mr-2 text-[13px] font-semibold text-signal">
                          Bitcoin
                        </span>
                        <button
                          type="button"
                          onClick={() => setTab("Bitcoin Only")}
                          className="text-left text-[15px] font-medium"
                        >
                          <span className="tnum">
                            {new Intl.NumberFormat("en-US", {
                              style: "currency",
                              currency: "USD",
                              maximumFractionDigits: 0,
                            }).format(bitcoinPrice)}
                          </span>
                          {bitcoinChange !== null && (
                            <span
                              className={
                                bitcoinChange >= 0 ? "text-market" : "text-pulse"
                              }
                            >
                              {`, ${bitcoinChange >= 0 ? "up" : "down"} ${Math.abs(bitcoinChange).toFixed(1)} percent in 24 hours`}
                            </span>
                          )}
                        </button>
                      </li>
                    )}
                    {freelanceFirst && (
                      <li className="border-b border-rule px-4 py-3 last:border-b-0">
                        <span className="mr-2 text-[13px] font-semibold text-signal">
                          Freelance
                        </span>
                        {freelanceFirst.source_url &&
                        freelanceFirst.source_url !== "#" ? (
                          <a
                            href={freelanceFirst.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wire-link text-[15px] font-medium"
                          >
                            {freelanceFirst.title}
                          </a>
                        ) : (
                          <span className="text-[15px] font-medium">
                            {freelanceFirst.title}
                          </span>
                        )}
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Tool of the day, free, all sections view only */}
              {active === "all" && (
                <ToolOfDayCard tool={data.briefing.tool_of_day} />
              )}

              {/* Lead story, all sections view only */}
              {lead && (
                <div className="mb-10 border-b-2 border-ink pb-8">
                  <p className="mb-2 text-[13px] font-semibold text-signal">
                    {categoryMeta(lead.category).short}
                  </p>
                  <BriefingCard item={lead} lead />
                </div>
              )}

              {sections.every((s) => s.items.length === 0) && !lead ? (
                <div className="border border-rule p-6 text-center">
                  <Inbox size={26} className="mx-auto mb-3 text-steel" aria-hidden="true" />
                  <p className="text-sm text-steel">
                    Nothing in this section today. Try another section.
                  </p>
                </div>
              ) : (
                <div className="md:columns-2 md:gap-10">
                  {sections.map(
                    ({ category, items }) =>
                      items.length > 0 && (
                        <section
                          key={category}
                          aria-label={category}
                          className="mb-10 break-inside-avoid"
                        >
                          <h2 className="font-display mb-1 text-xl font-bold">
                            {category}
                          </h2>
                          <p className="mb-5 text-[13px] text-steel">
                            {categoryMeta(category).tagline}
                          </p>
                          <div className="flex flex-col gap-6">
                            {items.map((item) => (
                              <BriefingCard key={item.id} item={item} />
                            ))}
                          </div>
                        </section>
                      )
                  )}
                </div>
              )}

              <p className="mt-4 border-t border-rule pt-4 text-[13px] leading-relaxed text-steel md:hidden">
                Briefing for {data.briefing.briefing_date}. Items link out to
                their original sources. Bitcoin means Bitcoin only.
              </p>
            </div>
          </div>
        )}
      </main>

      <BottomNav active={active} onChange={setTab} />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-paper text-steel">
          <Loader2 size={28} className="animate-spin text-signal" aria-hidden="true" />
        </div>
      }
    >
      <Feed />
    </Suspense>
  );
}
