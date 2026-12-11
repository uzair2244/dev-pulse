import type { Category } from "./types";

export interface CategoryMeta {
  id: Category;
  short: string;
  tagline: string;
  accent: string;
}

export const CATEGORY_META: CategoryMeta[] = [
  {
    id: "AI Tools Trending",
    short: "AI Tools",
    tagline: "New AI tools and what is trending right now",
    accent: "text-cyan-300",
  },
  {
    id: "Bitcoin Only",
    short: "Bitcoin",
    tagline: "Bitcoin price, momentum, and market mood",
    accent: "text-amber-300",
  },
  {
    id: "Freelance Market",
    short: "Freelance",
    tagline: "Rates, demand, and where clients are hiring",
    accent: "text-emerald-300",
  },
  {
    id: "React Next.js TypeScript Stack",
    short: "Stack",
    tagline: "Releases and changes in your core stack",
    accent: "text-violet-300",
  },
  {
    id: "AI Agents and Workflow Automation",
    short: "Agents",
    tagline: "Agents and automation people are building with",
    accent: "text-pink-300",
  },
];

export function categoryMeta(category: Category): CategoryMeta {
  return (
    CATEGORY_META.find((c) => c.id === category) ?? CATEGORY_META[0]
  );
}
