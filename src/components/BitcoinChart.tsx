"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchHistory, type HistoryBriefing } from "@/lib/history";

const WIDTH = 640;
const HEIGHT = 200;
const PAD_X = 8;
const PAD_TOP = 26;
const PAD_BOTTOM = 28;

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatShortDate(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00+05:00`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Karachi",
  }).format(d);
}

interface Point {
  x: number;
  y: number;
  price: number;
  date: string;
}

export default function BitcoinChart() {
  const [briefings, setBriefings] = useState<HistoryBriefing[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchHistory()
      .then((data) => {
        if (!cancelled) setBriefings(data.briefings);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const priced = useMemo(() => {
    if (!briefings) return null;
    return briefings
      .filter((b) => b.bitcoin?.price_usd !== null && b.bitcoin?.price_usd !== undefined)
      .slice(0, 7)
      .reverse();
  }, [briefings]);

  if (error) {
    return (
      <p className="mt-4 border-t border-rule pt-4 text-sm text-steel">
        Could not load the chart.
      </p>
    );
  }

  if (!priced) {
    return (
      <p className="mt-4 border-t border-rule pt-4 text-sm text-steel">
        Loading the chart...
      </p>
    );
  }

  if (priced.length < 2) {
    return (
      <p className="mt-4 border-t border-rule pt-4 text-sm leading-relaxed text-steel">
        The chart is still building. It will appear once more briefings are
        stored.
      </p>
    );
  }

  const prices = priced.map((b) => b.bitcoin!.price_usd as number);
  let min = Math.min(...prices);
  let max = Math.max(...prices);
  if (min === max) {
    min = min * 0.99;
    max = max * 1.01;
  }
  const span = max - min;
  const innerW = WIDTH - PAD_X * 2;
  const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const points: Point[] = priced.map((b, i) => {
    const price = b.bitcoin!.price_usd as number;
    return {
      x: PAD_X + (priced.length === 1 ? innerW / 2 : (i * innerW) / (priced.length - 1)),
      y: PAD_TOP + innerH - ((price - min) / span) * innerH,
      price,
      date: b.briefing_date,
    };
  });

  const line = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${points[points.length - 1].x.toFixed(1)},${HEIGHT - PAD_BOTTOM} L${points[0].x.toFixed(1)},${HEIGHT - PAD_BOTTOM} Z`;

  const minPoint = points.reduce((a, b) => (b.price <= a.price ? b : a));
  const maxPoint = points.reduce((a, b) => (b.price >= a.price ? b : a));
  const first = priced[0].bitcoin!.price_usd as number;
  const last = priced[priced.length - 1].bitcoin!.price_usd as number;
  const change = ((last - first) / first) * 100;
  const changeUp = change >= 0;

  return (
    <div className="mt-4 border-t border-rule pt-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">Bitcoin over the last 7 days</h3>
        <p
          className={`tnum text-[13px] font-semibold ${
            changeUp ? "text-market" : "text-pulse"
          }`}
        >
          {changeUp ? "Up" : "Down"} {Math.abs(change).toFixed(1)} percent in 7
          days
        </p>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Bitcoin price over the last ${priced.length} briefings, from ${formatPrice(min)} to ${formatPrice(max)}`}
        className="mt-3 w-full"
      >
        <path
          d={area}
          fill="var(--color-signal)"
          fillOpacity={0.08}
          stroke="none"
        />
        <path
          d={line}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p) => (
          <circle
            key={p.date}
            cx={p.x}
            cy={p.y}
            r={3}
            fill="var(--color-paper)"
            stroke="var(--color-signal)"
            strokeWidth={2}
          />
        ))}
        <text
          x={maxPoint.x}
          y={Math.max(12, maxPoint.y - 10)}
          textAnchor="middle"
          fontSize={12}
          fontWeight={600}
          fill="var(--color-steel)"
        >
          {formatPrice(max)}
        </text>
        <text
          x={minPoint.x}
          y={Math.min(HEIGHT - PAD_BOTTOM + 16, minPoint.y + 20)}
          textAnchor="middle"
          fontSize={12}
          fontWeight={600}
          fill="var(--color-steel)"
        >
          {formatPrice(min)}
        </text>
        <text
          x={points[0].x}
          y={HEIGHT - 6}
          textAnchor="start"
          fontSize={12}
          fill="var(--color-steel)"
        >
          {formatShortDate(points[0].date)}
        </text>
        <text
          x={points[points.length - 1].x}
          y={HEIGHT - 6}
          textAnchor="end"
          fontSize={12}
          fill="var(--color-steel)"
        >
          {formatShortDate(points[points.length - 1].date)}
        </text>
      </svg>
      <p className="mt-1 text-[13px] text-steel">
        Only prices already stored in past briefings. No prices are guessed
        between briefings.
      </p>
    </div>
  );
}
