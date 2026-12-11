"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ClipboardCopy } from "lucide-react";
import type { ToolOfDay } from "@/lib/types";

/*
 * The free tool of the day. Same editorial voice as the rest of the
 * page: Fraunces heading, Inter body, semantic tokens so light and
 * dark themes both work, hairline rules, no gradients, no glass.
 * Renders nothing when a briefing has no tool yet.
 */
export default function ToolOfDayCard({
  tool,
  showBrowseLink = true,
}: {
  tool: ToolOfDay | null;
  showBrowseLink?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (!tool) return null;

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(tool.prompt);
    } catch {
      const area = document.createElement("textarea");
      area.value = tool.prompt;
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
    <section
      aria-label="Tool of the day"
      className="mb-8 border border-rule"
    >
      <div className="border-t-2 border-signal px-4 pt-4 sm:px-5">
        <p className="text-[13px] font-semibold text-signal">
          Tool of the day
        </p>
        <h2 className="font-display mt-1 text-2xl font-bold leading-tight tracking-tight">
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="wire-link"
          >
            {tool.name}
          </a>
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/85">
          {tool.tagline}
        </p>
        <p className="mt-3 text-[15px] leading-relaxed">
          <span className="font-semibold">What it replaces: </span>
          {tool.replaces}
        </p>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-semibold text-steel">
            The exact prompt to use
          </p>
          <button
            type="button"
            onClick={copyPrompt}
            aria-live="polite"
            className="flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-signal"
          >
            <ClipboardCopy size={15} aria-hidden="true" />
            {copied ? "Copied" : "Copy prompt"}
          </button>
        </div>
        <p className="mt-2 whitespace-pre-wrap border border-rule bg-wash px-3 py-3 text-[15px] leading-relaxed">
          {tool.prompt}
        </p>

        {tool.setup_steps.length > 0 && (
          <div className="mt-4">
            <p className="text-[13px] font-semibold text-steel">
              How to set it up
            </p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed">
              {tool.setup_steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        <p className="mt-4 text-sm font-medium text-market">
          Time saved: {tool.time_saved}
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-steel">
          Tested on: {tool.tested_note}
        </p>
      </div>

      {showBrowseLink && (
        <div className="border-t border-rule px-4 py-3 sm:px-5">
          <Link href="/tools" className="wire-link text-sm font-medium">
            Browse all tools
          </Link>
        </div>
      )}
    </section>
  );
}
