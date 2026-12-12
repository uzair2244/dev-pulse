"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "google">("idle");
  const [message, setMessage] = useState<string | null>(
    searchParams.get("error") === "link"
      ? "That sign in link did not work. Ask for a fresh link below."
      : null
  );
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const rawNext = searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/";

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setSignedInEmail(data.user?.email ?? null);
    });
  }, []);

  async function sendMagicLink(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      setMessage("Sign in is not connected yet. Please try again shortly.");
      return;
    }
    setStatus("sending");
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    setStatus(error ? "idle" : "sent");
    setMessage(
      error
        ? "We could not send the link. Check the email address and try again."
        : "Check your inbox. The sign in link is on its way."
    );
  }

  async function signInWithGoogle() {
    const supabase = createClient();
    if (!supabase) {
      setMessage("Sign in is not connected yet. Please try again shortly.");
      return;
    }
    setStatus("google");
    setMessage(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      setStatus("idle");
      setMessage("Google sign in is not switched on yet. Use the email link for now.");
    }
  }

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <PageHeader
        subtitle="Your briefing, your topics"
        links={[
          { href: "/archive", label: "Archive" },
          { href: "/tools", label: "Tools" },
          { href: "/", label: "Back to today" },
        ]}
      />
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 md:pt-12">
        <div className="max-w-xl">
          <h1 className="font-display text-[34px] font-bold leading-tight tracking-tight sm:text-4xl">
            Sign in to Dev Pulse
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-steel">
            Your morning briefing, filtered to the topics you care
            about. Sign in to read it.
          </p>

          {signedInEmail ? (
            <div className="mt-8 border border-rule p-5">
              <p className="text-[15px] leading-relaxed">
                You are signed in as{" "}
                <span className="font-semibold">{signedInEmail}</span>.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/onboarding"
                  className="flex min-h-11 items-center bg-signal px-5 text-sm font-semibold text-paper"
                >
                  Choose your topics
                </Link>
                <Link
                  href="/profile"
                  className="flex min-h-11 items-center border border-ink px-5 text-sm font-semibold"
                >
                  View profile
                </Link>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={sendMagicLink} className="mt-8">
                <label htmlFor="email" className="text-sm font-semibold">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 min-h-12 w-full border border-rule bg-paper px-3 py-3 text-[15px] text-ink placeholder:text-steel"
                />
                <button
                  type="submit"
                  disabled={status === "sending" || status === "sent"}
                  className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 bg-signal px-6 text-sm font-semibold text-paper disabled:opacity-60 sm:w-auto"
                >
                  {status === "sending" ? (
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Mail size={16} aria-hidden="true" />
                  )}
                  {status === "sent" ? "Link sent" : "Email me a sign in link"}
                </button>
                <p className="mt-2 text-[13px] leading-relaxed text-steel">
                  No password to remember. The link signs you in and
                  takes you to choose your topics.
                </p>
              </form>

              <div className="my-6 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-rule" />
                <span className="text-xs font-semibold text-steel">or</span>
                <span className="h-px flex-1 bg-rule" />
              </div>

              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={status === "google"}
                className="flex min-h-12 w-full items-center justify-center gap-2 border border-ink px-6 text-sm font-semibold disabled:opacity-60 sm:w-auto"
              >
                {status === "google" && (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                )}
                Continue with Google
              </button>
            </>
          )}

          {message && (
            <p role="status" className="mt-5 border border-rule bg-wash px-4 py-3 text-sm leading-relaxed">
              {message}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-paper text-steel">
          <Loader2 size={28} className="animate-spin text-signal" aria-hidden="true" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
