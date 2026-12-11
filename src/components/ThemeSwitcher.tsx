"use client";

import { useEffect, useState } from "react";

type ThemeChoice = "light" | "dark" | "auto";

const STORAGE_KEY = "dev-pulse-theme";
const CHOICES: ThemeChoice[] = ["light", "dark", "auto"];

function isDarkChoice(choice: ThemeChoice): boolean {
  if (choice === "dark") return true;
  if (choice === "light") return false;
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function readStoredChoice(): ThemeChoice {
  if (typeof window === "undefined") return "auto";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "auto") {
      return stored;
    }
  } catch {
    return "auto";
  }
  return "auto";
}

function applyChoice(choice: ThemeChoice) {
  const dark = isDarkChoice(choice);
  document.documentElement.classList.toggle("dark", dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", dark ? "#0b1a2e" : "#ffffff");
  }
}

export default function ThemeSwitcher() {
  const [choice, setChoice] = useState<ThemeChoice>(readStoredChoice);

  useEffect(() => {
    applyChoice(choice);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (choice === "auto") applyChoice("auto");
    };
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, [choice]);

  const pick = (next: ThemeChoice) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Storage unavailable: the choice still applies for this visit. */
    }
    setChoice(next);
  };

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="flex shrink-0 items-center border border-rule"
    >
      {CHOICES.map((c) => {
        const active = choice === c;
        const label = c === "light" ? "Light" : c === "dark" ? "Dark" : "Auto";
        return (
          <button
            key={c}
            type="button"
            onClick={() => pick(c)}
            aria-pressed={active}
            className={`min-h-9 px-2.5 text-xs font-semibold capitalize ${
              active ? "bg-ink text-paper" : "text-ink"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
