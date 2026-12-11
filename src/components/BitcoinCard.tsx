import { Bitcoin } from "lucide-react";
import BitcoinChart from "@/components/BitcoinChart";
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
        className="border border-rule border-t-[3px] border-t-bitcoin bg-paper p-5"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center bg-bitcoin text-paper">
            <Bitcoin size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold">Bitcoin</h2>
            <p className="text-sm text-steel">
              No price snapshot in today&apos;s briefing yet.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const change = bitcoin.change_24h;
  const isUp = change !== null && change >= 0;

  return (
    <section
      aria-label="Bitcoin snapshot"
      className="border border-rule border-t-[3px] border-t-bitcoin bg-paper p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center bg-bitcoin text-paper">
            <Bitcoin size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold">Bitcoin</h2>
            <p className="text-[13px] text-steel">Price and 24 hour change</p>
          </div>
        </div>
        {isSample && (
          <span className="border border-rule px-2 py-1 text-[11px] font-semibold text-steel">
            Sample
          </span>
        )}
      </div>
      <p className="tnum mt-5 text-[44px] font-bold leading-none tracking-tight">
        {formatPrice(bitcoin.price_usd)}
      </p>
      {change !== null && (
        <p
          className={`mt-3 text-[15px] font-semibold ${
            isUp ? "text-market" : "text-pulse"
          }`}
        >
          {isUp ? "Up" : "Down"} {Math.abs(change).toFixed(1)} percent in 24
          hours
        </p>
      )}
      {bitcoin.summary && (
        <p className="mt-3 border-t border-rule pt-3 text-sm leading-relaxed text-steel">
          {bitcoin.summary}
        </p>
      )}
      <BitcoinChart />
      <p className="mt-3 text-[13px] text-steel">
        Bitcoin only. No other crypto is covered in this briefing.
      </p>
    </section>
  );
}
