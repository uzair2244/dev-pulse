"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Loader2, LogOut, Pencil, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

/*
 * Header account control. Signed out, it is a plain Sign in link.
 * Signed in, it is an account menu: the button opens a small menu
 * with the account email, plan, profile and topic links, and a
 * sign out action that asks for confirmation inside the menu.
 * While the session is still loading it renders a same size
 * placeholder, so a fast click can never land on the login page
 * by mistake.
 */
export default function AuthButton({
  variant,
}: {
  variant: "desktop" | "mobile";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [email, setEmail] = useState<string | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setReady(true);
      return;
    }
    const client = supabase;
    let mounted = true;

    async function loadPlan(userId: string) {
      const { data } = await client
        .from("profiles")
        .select("plan")
        .eq("id", userId)
        .maybeSingle();
      if (mounted) setPlan(data?.plan === "pro" ? "Pro" : "Free");
    }

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setEmail(data.user?.email ?? null);
      setReady(true);
      if (data.user) loadPlan(data.user.id);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
      setReady(true);
      if (session?.user) loadPlan(session.user.id);
      else setPlan(null);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  /* Close the menu on outside click, Escape, or route change. */
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
        setConfirming(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setConfirming(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
    setConfirming(false);
  }, [pathname]);

  async function signOut() {
    const supabase = createClient();
    if (!supabase) return;
    setSigningOut(true);
    await supabase.auth.signOut();
    setSigningOut(false);
    setOpen(false);
    setConfirming(false);
    setEmail(null);
    setPlan(null);
    router.push("/");
    router.refresh();
  }

  const initial = email ? email.slice(0, 1).toUpperCase() : "";

  const menu = (
    <div
      role="menu"
      aria-label="Account menu"
      className="absolute right-0 top-full z-50 mt-2 w-64 border border-rule bg-paper shadow-[0_12px_32px_rgba(16,35,63,0.16)]"
    >
      <div className="border-b border-rule px-4 py-3">
        <p className="truncate text-sm font-semibold text-ink">{email}</p>
        <p className="mt-0.5 text-[13px] text-steel">
          {plan ? `${plan} plan` : "Signed in"}
        </p>
      </div>
      <div className="py-1">
        <Link
          href="/profile"
          role="menuitem"
          className="flex min-h-11 items-center gap-2 px-4 text-sm font-medium text-ink hover:bg-wash"
        >
          <User size={16} aria-hidden="true" />
          Profile
        </Link>
        <Link
          href="/onboarding"
          role="menuitem"
          className="flex min-h-11 items-center gap-2 px-4 text-sm font-medium text-ink hover:bg-wash"
        >
          <Pencil size={16} aria-hidden="true" />
          Edit your topics
        </Link>
      </div>
      <div className="border-t border-rule py-1">
        {confirming ? (
          <div className="px-4 py-3">
            <p className="text-sm font-medium text-ink">
              Sign out of Dev Pulse?
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={signingOut}
                className="flex min-h-11 flex-1 items-center justify-center border border-ink px-3 text-sm font-semibold text-ink disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 bg-signal px-3 text-sm font-semibold text-paper disabled:opacity-60"
              >
                {signingOut && (
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                )}
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            role="menuitem"
            onClick={() => setConfirming(true)}
            className="flex min-h-11 w-full items-center gap-2 px-4 text-left text-sm font-medium text-pulse hover:bg-wash"
          >
            <LogOut size={16} aria-hidden="true" />
            Sign out
          </button>
        )}
      </div>
    </div>
  );

  if (!ready) {
    /* Same size placeholder while the session loads. */
    if (variant === "mobile") {
      return (
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center border border-rule bg-paper text-steel"
        >
          <Loader2 size={16} className="animate-spin" />
        </span>
      );
    }
    return (
      <span
        aria-hidden="true"
        className="flex min-h-11 items-center border border-rule px-4 text-sm font-semibold text-steel"
      >
        <Loader2 size={15} className="animate-spin" />
      </span>
    );
  }

  if (!email) {
    if (variant === "mobile") {
      return (
        <Link
          href="/login"
          aria-label="Sign in"
          className="flex h-11 w-11 shrink-0 items-center justify-center border border-rule bg-paper text-ink"
        >
          <User size={18} aria-hidden="true" />
        </Link>
      );
    }
    return (
      <Link
        href="/login"
        className="flex min-h-11 items-center border border-ink px-4 text-sm font-semibold text-ink"
      >
        Sign in
      </Link>
    );
  }

  if (variant === "mobile") {
    return (
      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => {
            setOpen((value) => !value);
            setConfirming(false);
          }}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Account menu"
          className="flex h-11 w-11 items-center justify-center border border-rule bg-paper text-sm font-bold text-ink"
        >
          {initial}
        </button>
        {open && menu}
      </div>
    );
  }

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          setConfirming(false);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex min-h-11 items-center gap-2 border border-ink px-4 text-sm font-semibold text-ink"
      >
        <span
          aria-hidden="true"
          className="flex h-6 w-6 items-center justify-center bg-ink text-xs font-bold text-paper"
        >
          {initial}
        </span>
        Profile
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      {open && menu}
    </div>
  );
}
