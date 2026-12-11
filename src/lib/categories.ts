import type { Category } from "./types";

export interface CategoryMeta {
  id: Category;
  short: string;
  tagline: string;
}

export const CATEGORY_META: CategoryMeta[] = [
  {
    id: "AI Tools Trending",
    short: "AI Tools",
    tagline: "New AI tools and what is trending right now",
  },
  {
    id: "Bitcoin Only",
    short: "Bitcoin",
    tagline: "Bitcoin price, momentum, and market mood",
  },
  {
    id: "Freelance Market",
    short: "Freelance",
    tagline: "Rates, demand, and where clients are hiring",
  },
  {
    id: "React Next.js TypeScript Stack",
    short: "Stack",
    tagline: "Releases and changes in your core stack",
  },
  {
    id: "AI Agents and Workflow Automation",
    short: "Agents",
    tagline: "Agents and automation people are building with",
  },
];

export function categoryMeta(category: Category): CategoryMeta {
  return CATEGORY_META.find((c) => c.id === category) ?? CATEGORY_META[0];
}
