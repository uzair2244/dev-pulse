"use client";

import { categoryMeta } from "@/lib/categories";

export default function CategoryChip({
  category,
  active,
  onSelect,
}: {
  category: string;
  active: boolean;
  onSelect: (category: string) => void;
}) {
  const label = category === "all" ? "All" : categoryMeta(category).short;
  return (
    <button
      type="button"
      data-category={category}
      onClick={() => onSelect(category)}
      aria-pressed={active}
      className={`min-h-10 shrink-0 snap-start border px-4 text-sm font-semibold ${
        active
          ? "border-ink bg-ink text-paper"
          : "border-rule bg-paper text-ink"
      }`}
    >
      {label}
    </button>
  );
}
