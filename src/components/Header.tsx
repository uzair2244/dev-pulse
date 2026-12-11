import { Activity, RefreshCw } from "lucide-react";

function formatDate(dateStr: string | null): string {
  if (!dateStr) {
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Asia/Karachi",
    }).format(new Date());
  }
  const d = new Date(`${dateStr}T12:00:00+05:00`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
}

export default function Header({
  briefingDate,
  isSample,
  onRefresh,
  refreshing,
}: {
  briefingDate: string | null;
  isSample: boolean;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  return (
    <header className="sticky top-0 z-40">
      <div className="glass border-x-0 border-t-0 px-5 pt-4 pb-4 sm:pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/25 to-violet-500/25 border border-white/10">
              <Activity size={22} className="text-cyan-300" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-400">
                {formatDate(briefingDate)}
              </p>
              <h1 className="text-xl font-bold leading-tight text-slate-100">
                Good morning <span className="text-gradient">Uzair</span>
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh briefing"
            className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full glass text-slate-200 transition-all duration-300 hover:border-cyan-400/50 active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
          </button>
        </div>
        {isSample && (
          <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs leading-relaxed text-amber-200">
            Sample briefing. Connect Supabase to see today&apos;s real briefing.
          </p>
        )}
      </div>
    </header>
  );
}
