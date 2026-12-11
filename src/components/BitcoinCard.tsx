import { Bitcoin, TrendingDown, TrendingUp } from "lucide-react";
import type { BitcoinSnapshot } from "@/lib/types";

function formatPrice(price: number | null): string {
  if (price === null || price === undefined) return "Not available";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function BitcoinCard({
  bitcoin,
  isSample,
}: {
  bitcoin: BitcoinSnapshot | null;
  isSample: boolean;
}) {
  if (!bitcoin) {
    return (
      <section
        aria-label="Bitcoin snapshot"
        className="glass-card animate-rise rounded-3xl p-5"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 border border-amber-400/25">
            <Bitcoin size={22} className="text-amber-300" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-100">Bitcoin</h2>
            <p className="text-sm text-slate-400">
              No price snapshot in today&apos;s briefing yet.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const change = bitcoin.change_24h;
  const isUp = change !== null && change >= 0;
  const ChangeIcon = isUp ? TrendingUp : TrendingDown;

  return (
    <section
      aria-label="Bitcoin snapshot"
      className="animate-rise overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-400/15 via-[#121218] to-violet-500/15 p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 border border-amber-400/25">
            <Bitcoin size={22} className="text-amber-300" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-100">Bitcoin</h2>
            <p className="text-xs text-slate-400">Price and 24 hour change</p>
          </div>
        </div>
        {isSample && (
          <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-200">
            Sample
          </span>
        )}
      </div>
      <p className="mt-4 text-4xl font-bold tracking-tight text-slate-100">
        {formatPrice(bitcoin.price_usd)}
      </p>
      {change !== null && (
        <p
          className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
            isUp
              ? "bg-emerald-400/15 text-emerald-300"
              : "bg-rose-400/15 text-rose-300"
          }`}
        >
          <ChangeIcon size={16} aria-hidden="true" />
          {isUp ? "+" : ""}
          {change.toFixed(1)} percent in 24 hours
        </p>
      )}
      {bitcoin.summary && (
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {bitcoin.summary}
        </p>
      )}
      <p className="mt-3 text-xs text-slate-500">
        Bitcoin only. No other crypto is covered in this briefing.
      </p>
    </section>
  );
}
