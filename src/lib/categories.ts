import type { Category, Topic } from "./types";

export interface CategoryMeta {
  id: string;
  slug: string;
  short: string;
  tagline: string;
  sortOrder: number;
  isCore: boolean;
}

export const CATEGORY_META: CategoryMeta[] = [
  { id: "AI Tools Trending", slug: "ai-tools", short: "AI Tools", tagline: "New AI tools and what is trending right now", sortOrder: 10, isCore: true },
  { id: "Bitcoin Only", slug: "bitcoin", short: "Bitcoin", tagline: "Bitcoin price, momentum, and market mood", sortOrder: 20, isCore: true },
  { id: "Freelance Market", slug: "freelance", short: "Freelance", tagline: "Rates, demand, and where clients are hiring", sortOrder: 30, isCore: true },
  { id: "React Next.js TypeScript Stack", slug: "stack", short: "Stack", tagline: "Releases and changes in your core stack", sortOrder: 40, isCore: true },
  { id: "AI Agents and Workflow Automation", slug: "agents", short: "Agents", tagline: "Agents and automation people are building with", sortOrder: 50, isCore: true },
  { id: "DevOps and Cloud", slug: "devops", short: "DevOps", tagline: "Hosting, deploys, cloud tools, and reliability", sortOrder: 60, isCore: false },
  { id: "Mobile Development", slug: "mobile", short: "Mobile", tagline: "React Native, Expo, iOS, and Android changes", sortOrder: 70, isCore: false },
  { id: "UI and UX Design", slug: "ui-ux", short: "Design", tagline: "Interface design, systems, and product craft", sortOrder: 80, isCore: false },
  { id: "Remote Jobs", slug: "remote-jobs", short: "Jobs", tagline: "Remote roles, hiring signals, and where to apply", sortOrder: 90, isCore: false },
];

export const FALLBACK_TOPICS: Topic[] = CATEGORY_META.map((meta) => ({
  id: meta.slug,
  slug: meta.slug,
  name: meta.id,
  tagline: meta.tagline,
  sort_order: meta.sortOrder,
  is_core: meta.isCore,
}));

export function categoryMeta(category: string): CategoryMeta {
  return (
    CATEGORY_META.find((c) => c.id === category) ?? {
      id: category,
      slug: category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      short: category,
      tagline: "",
      sortOrder: 999,
      isCore: false,
    }
  );
}

export function sortCategories(categories: string[], topics?: Topic[]): string[] {
  const order = new Map<string, number>();
  for (const topic of topics ?? []) order.set(topic.name, topic.sort_order);
  return [...categories].sort((a, b) => {
    const ao = order.get(a) ?? categoryMeta(a).sortOrder;
    const bo = order.get(b) ?? categoryMeta(b).sortOrder;
    return ao - bo || a.localeCompare(b);
  });
}

export const CATEGORY_BY_SLUG: Record<string, Category> = Object.fromEntries(
  CATEGORY_META.map((meta) => [meta.slug, meta.id as Category])
);

export const SLUG_BY_CATEGORY: Record<string, string> = Object.fromEntries(
  CATEGORY_META.map((meta) => [meta.id, meta.slug])
);
