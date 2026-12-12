"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { loadAuthState, type AuthState } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const router = useRouter();
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadAuthState()
      .then((state) => {
        if (mounted) setAuth(state);
      })
      .catch(() => {
        if (mounted) setAuth(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function signOut() {
    const supabase = createClient();
    if (!supabase) return;
    setSigningOut(true);
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const planLabel = auth?.profile?.plan === "pro" ? "Pro" : "Free";

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <PageHeader
        subtitle="Your account and topics"
        links={[
          { href: "/archive", label: "Archive" },
          { href: "/tools", label: "Tools" },
          { href: "/", label: "Back to today" },
        ]}
      />
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 md:pt-12">
        <div className="max-w-xl">
          <h1 className="font-display text-[34px] font-bold leading-tight tracking-tight sm:text-4xl">
            Profile
          </h1>

          {loading ? (
            <div className="flex items-center gap-3 py-16 text-steel">
              <Loader2 size={24} className="animate-spin text-signal" aria-hidden="true" />
              <p className="text-sm">Loading your profile...</p>
            </div>
          ) : !auth ? (
            <div className="mt-8 border border-rule p-5">
              <p className="text-[15px] leading-relaxed">
                You are not signed in. The full briefing stays free to
                read, and signing in lets you filter it to your topics.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-flex min-h-11 items-center bg-signal px-5 text-sm font-semibold text-paper"
              >
                Sign in
              </Link>
            </div>
          ) : (
            <div className="mt-8">
              <dl className="border-t border-rule">
                <div className="flex items-baseline justify-between gap-4 border-b border-rule py-4">
                  <dt className="text-sm font-semibold">Email</dt>
                  <dd className="min-w-0 truncate text-[15px]">{auth.email ?? "Not shown"}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-rule py-4">
                  <dt className="text-sm font-semibold">Plan</dt>
                  <dd className="text-[15px]">
                    {planLabel}
                    {planLabel === "Free"
                      ? ". Pro, coming soon, unlocks every topic plus the tools library."
                      : ""}
                  </dd>
                </div>
                <div className="border-b border-rule py-4">
                  <dt className="text-sm font-semibold">Your topics</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed">
                    {auth.interests.length > 0
                      ? auth.interests.join(", ")
                      : "No topics picked yet, so you see the full briefing."}
                  </dd>
                  <Link href="/onboarding" className="wire-link mt-3 inline-block text-sm font-medium">
                    Edit your topics
                  </Link>
                </div>
              </dl>

              {confirming ? (
                <div className="mt-6 border border-rule p-4">
                  <p className="text-[15px] font-medium">
                    Sign out of Dev Pulse?
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-steel">
                    Your topics stay saved. You can sign back in any time
                    with the same email.
                  </p>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirming(false)}
                      disabled={signingOut}
                      className="flex min-h-12 items-center border border-ink px-6 text-sm font-semibold disabled:opacity-60"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={signOut}
                      disabled={signingOut}
                      className="flex min-h-12 items-center gap-2 bg-signal px-6 text-sm font-semibold text-paper disabled:opacity-60"
                    >
                      {signingOut && (
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      )}
                      Yes, sign out
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="mt-6 flex min-h-12 items-center gap-2 border border-ink px-6 text-sm font-semibold"
                >
                  Sign out
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
