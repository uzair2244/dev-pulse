"use client";

import { Bitcoin, Briefcase, Home, Layers, Sparkles } from "lucide-react";
import type { Category } from "@/lib/types";

export type TabId = "all" | Category;

const TABS: Array<{ id: TabId; label: string; icon: typeof Home }> = [
  { id: "all", label: "Home", icon: Home },
  { id: "AI Tools Trending", label: "AI", icon: Sparkles },
  { id: "Bitcoin Only", label: "Bitcoin", icon: Bitcoin },
  { id: "Freelance Market", label: "Freelance", icon: Briefcase },
  { id: "React Next.js TypeScript Stack", label: "Stack", icon: Layers },
];

export default function BottomNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
}) {
  return (
    <nav
      aria-label="Briefing sections"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="flex items-stretch justify-between">
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 border-t-2 px-1 py-2 text-[11px] font-semibold ${
                isActive
                  ? "border-signal text-signal"
                  : "border-transparent text-steel"
              }`}
            >
              <Icon size={20} aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
