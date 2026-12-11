"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Lock, Search } from "lucide-react";
import ToolOfDayCard from "@/components/ToolOfDayCard";
import ThemeSwitcher, { ThemeCycleButton } from "@/components/ThemeSwitcher";
import { fetchHistory, type HistoryBriefing } from "@/lib/history";
import type { ToolOfDay } from "@/lib/types";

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

interface ToolEntry {
  briefing: HistoryBriefing;
  tool: ToolOfDay;
}

function matches(tool: ToolOfDay, query: string): boolean {
  const q = query.toLowerCase();
  return (
    tool.name.toLowerCase().includes(q) ||
    tool.replaces.toLowerCase().includes(q) ||
    tool.tagline.toLowerCase().includes(q)
  );
}

export default function ToolsPage() {
  const [briefings, setBriefings] = useState<HistoryBriefing[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [joinClicked, setJoinClicked] = useState(false);

  useEffect(() => {
    fetchHistory()
      .then((data) => setBriefings(data.briefings))
      .catch(() => {
        setError("Could not load the tools library. Please try again.");
      });
  }, []);

  const entries: ToolEntry[] = useMemo(() => {
    if (!briefings) return [];
    return briefings
      .filter((b) => b.tool_of_day)
      .map((b) => ({ briefing: b, tool: b.tool_of_day as ToolOfDay }));
  }, [briefings]);

  const searching = query.trim() !== "";
  const shown = useMemo(() => {
    const q = query.trim();
    if (!entries.length || q === "") return entries;
    return entries.filter((e) => matches(e.tool, q));
  }, [entries, query]);

  const todayEntry = !searching ? shown[0] ?? null : null;
  const olderEntries = !searching ? shown.slice(1) : shown;

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-rule bg-paper">
        {/* Compact mobile header, same two row pattern as the archive page */}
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
              One AI tool a day, kept here
            </p>
            <Link
              href="/archive"
              className="shrink-0 text-xs font-semibold text-ink"
            >
              Archive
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
              One AI tool a day, kept here
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ThemeSwitcher />
            <Link
              href="/archive"
              className="flex min-h-11 items-center border border-ink px-4 text-sm font-semibold"
            >
              Archive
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
          AI tools library
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-steel">
          One AI tool a day, tested on a real task, with the exact prompt
          and setup steps. Today tool is free for everyone. Older tools
          keep their prompt and setup steps in the Pro library.
        </p>

        {/* Pro upsell card. No checkout exists yet, so Join Pro only
            says payments open soon and never collects card details. */}
        <div className="mt-6 border border-rule">
          <div className="border-t-2 border-signal px-4 py-4 sm:px-5">
            <h2 className="font-display text-xl font-bold">
              Dev Pulse Pro
            </h2>
            <p className="mt-1 text-[15px] leading-relaxed">
              <span className="font-semibold">2 dollars a month. </span>
              The full library with every prompt and workflow template,
              searchable, plus each new tool the day it is featured.
            </p>
            <button
              type="button"
              onClick={() => setJoinClicked(true)}
              className="mt-3 min-h-11 bg-signal px-6 text-sm font-semibold text-paper"
            >
              Join Pro
            </button>
            {joinClicked && (
              <p className="mt-3 text-sm leading-relaxed text-steel">
                Payments open soon. Check back here and the button will
                work when Pro launches.
              </p>
            )}
          </div>
        </div>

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
            placeholder="Search tools by name, task, or tagline"
            aria-label="Search tools"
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
            <p className="text-sm">Loading the tools library...</p>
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

        {briefings && entries.length === 0 && (
          <div className="mt-8 border border-rule p-6 text-center sm:p-8">
            <h2 className="font-display mb-2 text-2xl font-bold">
              No tools featured yet
            </h2>
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-steel">
              The first tool of the day will appear here once the daily
              job has run. Please check back after 07:00 Asia/Karachi.
            </p>
          </div>
        )}

        {briefings && entries.length > 0 && searching && (
          <p className="mt-8 text-sm text-steel" role="status">
            {shown.length === 0
              ? "No tools match that search. Try a different word."
              : `${shown.length} ${shown.length === 1 ? "tool" : "tools"} found`}
          </p>
        )}

        {/* Today tool, fully free */}
        {todayEntry && (
          <div className="mt-8">
            <p className="mb-3 text-[13px] font-semibold text-signal">
              Today, free for everyone
            </p>
            <ToolOfDayCard
              tool={todayEntry.tool}
              showBrowseLink={false}
            />
            <p className="mt-3 text-[13px] text-steel">
              Featured {formatLongDate(todayEntry.briefing.briefing_date)}
            </p>
          </div>
        )}

        {/* Older tools: name and task visible, prompt and setup locked */}
        {olderEntries.length > 0 && (
          <div className="mt-10">
            <h2 className="font-display text-xl font-bold">
              {searching ? "Matching tools" : "Earlier tools"}
            </h2>
            <div className="mt-4 flex flex-col gap-6">
              {olderEntries.map(({ briefing, tool }) => (
                <article
                  key={briefing.id}
                  className="border border-rule"
                >
                  <div className="border-t-2 border-signal px-4 pt-4 sm:px-5">
                    <h3 className="font-display text-xl font-bold leading-tight tracking-tight">
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wire-link"
                      >
                        {tool.name}
                      </a>
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink/85">
                      {tool.tagline}
                    </p>
                    <p className="mt-3 pb-4 text-[15px] leading-relaxed">
                      <span className="font-semibold">
                        What it replaces:{" "}
                      </span>
                      {tool.replaces}
                    </p>
                  </div>
                  <div className="flex items-start gap-3 border-t border-rule bg-wash px-4 py-4 sm:px-5">
                    <Lock
                      size={18}
                      className="mt-0.5 shrink-0 text-steel"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold">
                        Pro library
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-steel">
                        The exact prompt and setup steps for this tool are
                        in the Pro library. Featured{" "}
                        {formatShortDate(briefing.briefing_date)}.
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
