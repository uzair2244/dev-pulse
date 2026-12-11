"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { BriefingItem } from "@/lib/types";

export default function BriefingCard({
  item,
  lead = false,
}: {
  item: BriefingItem;
  lead?: boolean;
}) {
  const [open, setOpen] = useState(lead);

  return (
    <article className="border-t border-rule pt-4 first:border-t-0 first:pt-0">
      <p className="mb-1.5 text-[13px] font-medium text-steel">
        {item.source_name}
      </p>
      <h3
        className={
          lead
            ? "font-display text-[30px] font-bold leading-[1.15] tracking-tight sm:text-[38px]"
            : "text-[17px] font-semibold leading-snug"
        }
      >
        {item.title}
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{item.summary}</p>
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-h-10 items-center gap-1 text-sm font-semibold text-signal"
        >
          Why it matters
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={open ? "rotate-180" : ""}
          />
        </button>
        {open && (
          <p className="mt-1 border-l-2 border-signal pl-3 text-sm leading-relaxed text-steel">
            {item.why_it_matters}
          </p>
        )}
      </div>
      {item.source_url && item.source_url !== "#" && (
        <a
          href={item.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="wire-link mt-3 inline-block min-h-10 text-sm font-medium leading-10"
        >
          Read the source
        </a>
      )}
    </article>
  );
}
