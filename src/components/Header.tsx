import { RefreshCw } from "lucide-react";
import type { BitcoinSnapshot } from "@/lib/types";

function formatDate(dateStr: string | null): string {
  if (!dateStr) {
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Asia/Karachi",
    }).format(new Date());
  }
  const d = new Date(`${dateStr}T12:00:00+05:00`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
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
      {/* Compact mobile header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:hidden">
        <div>
          <p className="font-display text-[22px] font-black leading-none tracking-tight">
            Dev Pulse
          </p>
          <p className="mt-1 text-xs text-steel">{formatDate(briefingDate)}</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          aria-label="Refresh briefing"
          className="flex h-11 min-w-11 shrink-0 items-center justify-center border border-rule bg-paper text-ink disabled:opacity-50"
        >
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
        </button>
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
              Good morning, Uzair
            </p>
          </div>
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
