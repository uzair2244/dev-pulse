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
      className="fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto w-full max-w-2xl px-3 pb-3">
        <div className="glass flex items-stretch justify-between rounded-3xl px-1.5 py-1.5">
          {TABS.map((tab) => {
            const isActive = active === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] font-medium transition-all duration-300 active:scale-95 ${
                  isActive
                    ? "bg-gradient-to-br from-cyan-400/20 to-violet-500/20 text-cyan-200"
                    : "text-slate-400 hover:text-slate-100"
                }`}
              >
                <Icon size={20} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
