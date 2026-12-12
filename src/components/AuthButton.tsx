"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AuthButton({
  variant,
}: {
  variant: "desktop" | "mobile";
}) {
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setReady(true);
      return;
    }
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setEmail(data.user?.email ?? null);
      setReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
      setReady(true);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (variant === "mobile") {
    if (ready && email) {
      return (
        <Link
          href="/profile"
          aria-label="Your profile"
          className="flex h-11 w-11 shrink-0 items-center justify-center border border-rule bg-paper text-sm font-bold text-ink"
        >
          {email.slice(0, 1).toUpperCase()}
        </Link>
      );
    }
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

  if (ready && email) {
    return (
      <Link
        href="/profile"
        className="flex min-h-11 items-center gap-2 border border-ink px-4 text-sm font-semibold text-ink"
      >
        <span
          aria-hidden="true"
          className="flex h-6 w-6 items-center justify-center bg-ink text-xs font-bold text-paper"
        >
          {email.slice(0, 1).toUpperCase()}
        </span>
        Profile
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
