import Link from "next/link";
import { RefreshCw } from "lucide-react";
import ThemeSwitcher, { ThemeCycleButton } from "@/components/ThemeSwitcher";
import AuthButton from "@/components/AuthButton";
import Greeting from "@/components/Greeting";
import type { BitcoinSnapshot } from "@/lib/types";

function formatDate(dateStr: string | null): string {
  if (!dateStr) {
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Karachi",
    }).format(new Date());
  }
  const d = new Date(`${dateStr}T12:00:00+05:00`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function formatNextBriefing(dateStr: string | null): string {
  const base = dateStr
    ? new Date(`${dateStr}T12:00:00+05:00`)
    : new Date();
  const next = new Date(base.getTime() + 24 * 60 * 60 * 1000);
  const day = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(next);
  return `Next briefing ${day} at 07:00`;
}

/* Short forms for the mobile header, so one meta line fits a 360px screen. */
function formatShortDate(dateStr: string | null): string {
  const d = dateStr
    ? new Date(`${dateStr}T12:00:00+05:00`)
    : new Date();
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(dateStr ? {} : { timeZone: "Asia/Karachi" }),
  }).format(d);
}

function formatNextBriefingShort(dateStr: string | null): string {
  const base = dateStr
    ? new Date(`${dateStr}T12:00:00+05:00`)
    : new Date();
  const next = new Date(base.getTime() + 24 * 60 * 60 * 1000);
  const day = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(next);
  return `Next ${day}, 07:00`;
}

function formatPrice(price: number | null): string {
  if (price === null || price === undefined) return "Price not available";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function Header({
  briefingDate,
  isSample,
  onRefresh,
  refreshing,
  bitcoin,
  itemCount,
  sourceLabel,
}: {
  briefingDate: string | null;
  isSample: boolean;
  onRefresh: () => void;
  refreshing: boolean;
  bitcoin: BitcoinSnapshot | null;
  itemCount: number;
  sourceLabel: string;
}) {
  const change = bitcoin?.change_24h ?? null;
  const changeUp = change !== null && change >= 0;
  const changeText =
    change === null
      ? "Change not available"
      : `${changeUp ? "Up" : "Down"} ${Math.abs(change).toFixed(1)} percent in 24 hours`;

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      {/* Compact mobile header: two rows, nothing wraps. Row 1 is the
          nameplate plus two 44px icon buttons. Row 2 is one short meta
          line: date, next briefing, and the Archive link. */}
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-2">
          <p className="font-display min-w-0 truncate text-[22px] font-black leading-none tracking-tight">
            Dev Pulse
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeCycleButton />
            <AuthButton variant="mobile" />
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh briefing"
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-rule bg-paper text-ink disabled:opacity-50"
            >
              <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="flex min-h-11 items-center gap-2 overflow-hidden whitespace-nowrap px-4 text-xs text-steel">
          <span className="shrink-0">{formatShortDate(briefingDate)}</span>
          <span className="min-w-0 truncate">
            {formatNextBriefingShort(briefingDate)}
          </span>
          <Link
            href="/archive"
            className="ml-auto flex min-h-11 shrink-0 items-center px-1 text-xs font-semibold text-ink"
          >
            Archive
          </Link>
          <Link
            href="/tools"
            className="flex min-h-11 shrink-0 items-center px-1 text-xs font-semibold text-ink"
          >
            Tools
          </Link>
        </div>
      </div>

      {/* Desktop masthead */}
      <div className="mx-auto hidden w-full max-w-6xl px-6 md:block">
        <div className="flex items-end justify-between gap-6 pb-4 pt-6">
          <div>
            <p className="text-sm text-steel">{formatDate(briefingDate)}</p>
            <p className="font-display mt-1 text-[42px] font-black leading-none tracking-tight">
              Dev Pulse
            </p>
            <p className="font-display mt-2 text-lg italic text-steel">
              <Greeting />
            </p>
            <p className="mt-1 text-[13px] text-steel">
              {formatNextBriefing(briefingDate)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ThemeSwitcher />
            <Link
              href="/archive"
              className="flex min-h-11 items-center border border-ink px-4 text-sm font-semibold text-ink"
            >
              Archive
            </Link>
            <Link
              href="/tools"
              className="flex min-h-11 items-center border border-ink px-4 text-sm font-semibold text-ink"
            >
              Tools
            </Link>
            <AuthButton variant="desktop" />
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="flex min-h-11 shrink-0 items-center gap-2 border border-ink px-4 text-sm font-semibold text-ink disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
              Refresh
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-0 border-t border-rule py-2 text-sm">
          <span className="pr-4">
            <span className="font-semibold">Bitcoin </span>
            <span className="tnum font-semibold">{formatPrice(bitcoin?.price_usd ?? null)}</span>
          </span>
          <span
            className={`border-l border-rule px-4 font-medium ${
              change === null ? "text-steel" : changeUp ? "text-market" : "text-pulse"
            }`}
          >
            {changeText}
          </span>
          <span className="border-l border-rule px-4 text-steel">
            {itemCount} {itemCount === 1 ? "story" : "stories"} today
          </span>
          <span className="border-l border-rule px-4 text-steel">{sourceLabel}</span>
        </div>
      </div>

      {isSample && (
        <p className="border-t border-rule bg-wash px-4 py-2 text-center text-xs text-steel md:text-left">
          <span className="mx-auto block max-w-6xl px-0 md:px-6">
            Sample briefing. Connect Supabase to see today&apos;s real briefing.
          </span>
        </p>
      )}
    </header>
  );
}
