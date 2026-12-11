import { ArrowUpRight, Lightbulb } from "lucide-react";
import type { BriefingItem } from "@/lib/types";
import { categoryMeta } from "@/lib/categories";

export default function BriefingCard({
  item,
  index,
}: {
  item: BriefingItem;
  index: number;
}) {
  const meta = categoryMeta(item.category);
  return (
    <article
      className="glass-card animate-rise rounded-3xl p-5"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={`rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium ${meta.accent}`}
        >
          {meta.short}
        </span>
        <span className="text-xs text-slate-500">{item.source_name}</span>
      </div>
      <h3 className="mb-2 text-base font-semibold leading-snug text-slate-100">
        {item.title}
      </h3>
      <p className="mb-3 text-sm leading-relaxed text-slate-400">
        {item.summary}
      </p>
      <p className="mb-4 flex items-start gap-2 rounded-2xl border border-cyan-400/15 bg-cyan-400/5 px-3 py-2.5 text-sm leading-relaxed text-cyan-100/90">
        <Lightbulb size={16} className="mt-0.5 shrink-0 text-cyan-300" aria-hidden="true" />
        <span>
          <span className="font-medium">Why it matters: </span>
          {item.why_it_matters}
        </span>
      </p>
      {item.source_url && item.source_url !== "#" && (
        <a
          href={item.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/10 px-4 text-sm font-medium text-slate-200 transition-all duration-300 hover:border-cyan-400/50 hover:text-cyan-200 active:scale-95"
        >
          Read source
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}
