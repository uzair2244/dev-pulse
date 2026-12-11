"use client";

import type { Category } from "@/lib/types";
import { categoryMeta } from "@/lib/categories";

export default function CategoryChip({
  category,
  active,
  onSelect,
}: {
  category: Category | "all";
  active: boolean;
  onSelect: (category: Category | "all") => void;
}) {
  const label = category === "all" ? "All" : categoryMeta(category).short;
  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      aria-pressed={active}
      className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-all duration-300 active:scale-95 ${
        active
          ? "border-cyan-400/60 bg-gradient-to-r from-cyan-400/20 to-violet-500/20 text-cyan-100"
          : "glass text-slate-300 hover:border-cyan-400/40 hover:text-slate-100"
      }`}
    >
      {label}
    </button>
  );
}
