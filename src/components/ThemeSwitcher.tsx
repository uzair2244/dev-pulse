"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeChoice = "light" | "dark" | "auto";

const STORAGE_KEY = "dev-pulse-theme";
const CHOICES: ThemeChoice[] = ["light", "dark", "auto"];
const THEME_EVENT = "dev-pulse-theme-change";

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

/*
 * One shared hook for every theme control on the page. The desktop
 * segmented switcher and the mobile cycle button both read and write
 * the same localStorage key, and a window event keeps every mounted
 * control in sync when another one changes the choice.
 */
function useThemeChoice() {
  const [choice, setChoice] = useState<ThemeChoice>(readStoredChoice);

  useEffect(() => {
    applyChoice(choice);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (readStoredChoice() === "auto") applyChoice("auto");
    };
    const onExternalChange = () => {
      setChoice(readStoredChoice());
    };
    mq.addEventListener("change", onSystemChange);
    window.addEventListener(THEME_EVENT, onExternalChange);
    return () => {
      mq.removeEventListener("change", onSystemChange);
      window.removeEventListener(THEME_EVENT, onExternalChange);
    };
  }, [choice]);

  const pick = (next: ThemeChoice) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Storage unavailable: the choice still applies for this visit. */
    }
    window.dispatchEvent(new Event(THEME_EVENT));
    setChoice(next);
  };

  return { choice, pick };
}

const CHOICE_LABEL: Record<ThemeChoice, string> = {
  light: "Light",
  dark: "Dark",
  auto: "Auto",
};

export default function ThemeSwitcher() {
  const { choice, pick } = useThemeChoice();

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="flex shrink-0 items-center border border-rule"
    >
      {CHOICES.map((c) => {
        const active = choice === c;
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
            {CHOICE_LABEL[c]}
          </button>
        );
      })}
    </div>
  );
}

/*
 * Mobile theme control: one 44px icon button that cycles Light, then
 * Dark, then Auto. The icon shows the current choice, and the label
 * names the current theme and the one a tap switches to.
 */
export function ThemeCycleButton() {
  const { choice, pick } = useThemeChoice();
  const next: ThemeChoice =
    choice === "light" ? "dark" : choice === "dark" ? "auto" : "light";
  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={() => pick(next)}
      aria-label={`Theme ${CHOICE_LABEL[choice]}, switch to ${CHOICE_LABEL[next]}`}
      className="flex h-11 w-11 shrink-0 items-center justify-center border border-rule bg-paper text-ink"
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
