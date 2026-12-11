"use client";

import { useRef, useState } from "react";
import { ChevronDown, Link2 } from "lucide-react";
import type { BriefingItem } from "@/lib/types";

export default function BriefingCard({
  item,
  lead = false,
}: {
  item: BriefingItem;
  lead?: boolean;
}) {
  const [open, setOpen] = useState(lead);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copyLink = async () => {
    const url = item.source_url;
    if (!url || url === "#") return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
      } catch {
        /* Clipboard unavailable: leave the button unchanged. */
      }
      document.body.removeChild(area);
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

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
        <span className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          <a
            href={item.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="wire-link inline-block min-h-10 text-sm font-medium leading-10"
          >
            Read the source
          </a>
          <button
            type="button"
            onClick={copyLink}
            aria-live="polite"
            className="flex min-h-10 items-center gap-1.5 text-sm font-medium text-steel"
          >
            <Link2 size={15} aria-hidden="true" />
            {copied ? "Copied" : "Copy link"}
          </button>
        </span>
      )}
    </article>
  );
}
