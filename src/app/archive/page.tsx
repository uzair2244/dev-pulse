"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import BriefingCard from "@/components/BriefingCard";
import ThemeSwitcher, { ThemeCycleButton } from "@/components/ThemeSwitcher";
import { fetchHistory, type HistoryBriefing } from "@/lib/history";
import { CATEGORIES, type BriefingItem } from "@/lib/types";
import { categoryMeta } from "@/lib/categories";

function formatLongDate(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00+05:00`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(d);
}

function formatShortDate(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00+05:00`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Karachi",
  }).format(d);
}

function formatPrice(price: number | null): string {
  if (price === null || price === undefined) return "Price not available";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

function matches(item: BriefingItem, query: string): boolean {
  const q = query.toLowerCase();
  return (
    item.title.toLowerCase().includes(q) ||
    item.summary.toLowerCase().includes(q) ||
    item.source_name.toLowerCase().includes(q)
  );
}

function groupItems(items: BriefingItem[]) {
  return CATEGORIES.map((category) => ({
    category,
    items: items.filter((i) => i.category === category),
  })).filter((g) => g.items.length > 0);
}

export default function ArchivePage() {
  const [briefings, setBriefings] = useState<HistoryBriefing[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchHistory()
      .then((data) => {
        setBriefings(data.briefings);
        if (data.briefings.length > 0) {
          setSelectedId(data.briefings[0].id);
        }
      })
      .catch(() => {
        setError("Could not load the archive. Please try again.");
      });
  }, []);

  const selected = useMemo(
    () => briefings?.find((b) => b.id === selectedId) ?? null,
    [briefings, selectedId]
  );

  const searchResults = useMemo(() => {
    const q = query.trim();
    if (!briefings || q === "") return null;
    return briefings
      .map((b) => ({
        briefing: b,
        items: b.items.filter((item) => matches(item, q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [briefings, query]);

  const totalMatches = useMemo(
    () =>
      searchResults?.reduce((sum, g) => sum + g.items.length, 0) ?? 0,
    [searchResults]
  );

  const searching = query.trim() !== "";

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-rule bg-paper">
        {/* Compact mobile header, same two row pattern as the home page */}
        <div className="md:hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5">
            <Link
              href="/"
              className="font-display min-w-0 truncate text-[22px] font-black leading-none tracking-tight"
            >
              Dev Pulse
            </Link>
            <div className="flex shrink-0 items-center gap-2">
              <ThemeCycleButton />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 px-4 pb-2.5">
            <p className="min-w-0 truncate text-xs text-steel">
              Past briefings, newest first
            </p>
            <Link
              href="/tools"
              className="shrink-0 text-xs font-semibold text-ink"
            >
              Tools
            </Link>
            <Link
              href="/"
              className="shrink-0 text-xs font-semibold text-ink"
            >
              Back to today
            </Link>
          </div>
        </div>

        {/* Desktop header */}
        <div className="mx-auto hidden w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 md:flex">
          <div className="min-w-0">
            <Link
              href="/"
              className="font-display text-[22px] font-black leading-none tracking-tight"
            >
              Dev Pulse
            </Link>
            <p className="mt-1 text-xs text-steel">
              Past briefings, newest first
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ThemeSwitcher />
            <Link
              href="/tools"
              className="flex min-h-11 items-center border border-ink px-4 text-sm font-semibold"
            >
              Tools
            </Link>
            <Link
              href="/"
              className="flex min-h-11 items-center border border-ink px-4 text-sm font-semibold"
            >
              Back to today
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 md:pt-8">
        <h1 className="font-display text-[30px] font-bold leading-tight tracking-tight sm:text-4xl">
          Archive
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-steel">
          Every past briefing, with its stories and the Bitcoin price for that
          day. Pick a date to read it, or search across all of them.
        </p>

        <div className="relative mt-6 max-w-xl">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-steel"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search past stories by title, summary, or source"
            aria-label="Search past stories"
            className="min-h-12 w-full border border-rule bg-paper py-3 pl-10 pr-10 text-[15px] text-ink placeholder:text-steel"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 min-h-9 -translate-y-1/2 px-2 text-sm font-semibold text-signal"
            >
              Clear
            </button>
          )}
        </div>

        {!briefings && !error && (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-steel">
            <Loader2 size={28} className="animate-spin text-signal" aria-hidden="true" />
            <p className="text-sm">Loading the archive...</p>
          </div>
        )}

        {error && (
          <div className="mt-8 border border-rule p-6 text-center">
            <p className="mb-4 text-base font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-11 bg-signal px-6 text-sm font-semibold text-paper"
            >
              Try again
            </button>
          </div>
        )}

        {briefings && briefings.length === 0 && (
          <div className="mt-8 border border-rule p-6 text-center sm:p-8">
            <h2 className="font-display mb-2 text-2xl font-bold">
              No past briefings yet
            </h2>
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-steel">
              The first briefing will appear here once the daily job has run.
              Please check back after 07:00 Asia/Karachi.
            </p>
          </div>
        )}

        {briefings && briefings.length > 0 && searching && (
          <div className="mt-8">
            <p className="text-sm text-steel" role="status">
              {totalMatches === 0
                ? "No stories match that search. Try a different word."
                : `${totalMatches} ${totalMatches === 1 ? "story" : "stories"} found`}
            </p>
            {searchResults?.map(({ briefing, items }) => (
              <section key={briefing.id} className="mt-8">
                <h2 className="font-display text-xl font-bold">
                  {formatLongDate(briefing.briefing_date)}
                </h2>
                <div className="mt-4 flex flex-col gap-8">
                  {groupItems(items).map(({ category, items: group }) => (
                    <div key={category}>
                      <h3 className="font-display mb-1 text-lg font-bold">
                        {category}
                      </h3>
                      <p className="mb-4 text-[13px] text-steel">
                        {categoryMeta(category).tagline}
                      </p>
                      <div className="flex flex-col gap-6">
                        {group.map((item) => (
                          <BriefingCard key={item.id} item={item} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {briefings && briefings.length > 0 && !searching && selected && (
          <div className="mt-8 md:grid md:grid-cols-[260px_1fr] md:gap-12">
            <aside>
              <div
                className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 no-scrollbar md:mx-0 md:mb-0 md:flex-col md:gap-0 md:overflow-visible md:px-0 md:pb-0"
                role="group"
                aria-label="Pick a briefing date"
              >
                {briefings.map((b) => {
                  const isActive = b.id === selected.id;
                  const change = b.bitcoin?.change_24h ?? null;
                  const changeUp = change !== null && change >= 0;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedId(b.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`min-h-11 shrink-0 snap-start border-l-2 px-3 py-2 text-left text-[15px] md:w-full ${
                        isActive
                          ? "border-signal font-semibold text-signal"
                          : "border-transparent text-ink"
                      }`}
                    >
                      <span className="block">{formatShortDate(b.briefing_date)}</span>
                      <span className="mt-0.5 block text-[13px] font-normal text-steel">
                        {b.items.length}{" "}
                        {b.items.length === 1 ? "story" : "stories"}
                        {b.bitcoin?.price_usd != null &&
                          `, Bitcoin ${formatPrice(b.bitcoin.price_usd)}`}
                        {change !== null &&
                          `, ${changeUp ? "up" : "down"} ${Math.abs(change).toFixed(1)} percent`}
                      </span>
                    </button>
                  );
                })}
                <span className="w-2 shrink-0 md:hidden" aria-hidden="true" />
              </div>
            </aside>

            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold">
                {formatLongDate(selected.briefing_date)}
              </h2>
              <p className="tnum mt-1 text-sm text-steel">
                {selected.items.length}{" "}
                {selected.items.length === 1 ? "story" : "stories"}
                {selected.bitcoin?.price_usd != null &&
                  `, Bitcoin ${formatPrice(selected.bitcoin.price_usd)}`}
              </p>
              <div className="mt-6 flex flex-col gap-8">
                {groupItems(selected.items).map(({ category, items }) => (
                  <section key={category} aria-label={category}>
                    <h3 className="font-display mb-1 text-xl font-bold">
                      {category}
                    </h3>
                    <p className="mb-5 text-[13px] text-steel">
                      {categoryMeta(category).tagline}
                    </p>
                    <div className="flex flex-col gap-6">
                      {items.map((item) => (
                        <BriefingCard key={item.id} item={item} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
