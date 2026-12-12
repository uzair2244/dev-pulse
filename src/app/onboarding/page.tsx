"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { loadAuthState, loadTopics } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import type { Topic } from "@/lib/types";

const FREE_TOPIC_LIMIT = 3;

export default function OnboardingPage() {
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [plan, setPlan] = useState<"free" | "pro">("free");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadTopics(), loadAuthState()])
      .then(([loadedTopics, auth]) => {
        if (!mounted) return;
        setTopics(loadedTopics);
        setSignedIn(Boolean(auth));
        if (auth) {
          setPlan(auth.profile?.plan ?? "free");
          const picked = new Set(
            loadedTopics
              .filter((topic) => auth.interests.includes(topic.name))
              .map((topic) => topic.id)
          );
          setSelected(picked);
        }
      })
      .catch(() => {
        if (mounted) setMessage("We could not load your topics. Please refresh the page.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const limit = plan === "pro" ? topics.length : FREE_TOPIC_LIMIT;
  const selectedTopics = useMemo(
    () => topics.filter((topic) => selected.has(topic.id)),
    [topics, selected]
  );

  function toggle(topic: Topic) {
    setMessage(null);
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(topic.id)) {
        next.delete(topic.id);
        return next;
      }
      if (next.size >= limit) {
        setMessage(
          `Free includes up to ${FREE_TOPIC_LIMIT} topics. Remove one first, or wait for Pro to unlock every topic.`
        );
        return current;
      }
      next.add(topic.id);
      return next;
    });
  }

  async function save() {
    const supabase = createClient();
    if (!supabase) {
      setMessage("Sign in is not connected yet, so topics cannot be saved.");
      return;
    }
    if (selected.size === 0) {
      setMessage("Pick at least one topic, or head back and read the full briefing.");
      return;
    }
    setSaving(true);
    setMessage(null);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      setSignedIn(false);
      return;
    }
    await supabase
      .from("profiles")
      .upsert({ id: user.id, email: user.email ?? null }, { onConflict: "id" });
    const { error: deleteError } = await supabase
      .from("user_topics")
      .delete()
      .eq("user_id", user.id);
    if (deleteError) {
      setSaving(false);
      setMessage("We could not save your topics. Please try again.");
      return;
    }
    const rows = [...selected].map((topicId) => ({
      user_id: user.id,
      topic_id: topicId,
    }));
    const { error: insertError } = await supabase
      .from("user_topics")
      .insert(rows);
    setSaving(false);
    if (insertError) {
      setMessage("We could not save your topics. Please try again.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <PageHeader
        subtitle="Choose what lands in your briefing"
        links={[
          { href: "/archive", label: "Archive" },
          { href: "/tools", label: "Tools" },
          { href: "/", label: "Back to today" },
        ]}
      />
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 md:pt-12">
        <div className="max-w-3xl">
          <h1 className="font-display text-[34px] font-bold leading-tight tracking-tight sm:text-4xl">
            What should your briefing cover?
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-steel">
            Pick the topics you want each morning. Bitcoin and the tool
            of the day stay in for everyone. A new topic starts with
            tomorrow briefing, once the morning job has researched it.
          </p>

          {loading ? (
            <div className="flex items-center gap-3 py-16 text-steel">
              <Loader2 size={24} className="animate-spin text-signal" aria-hidden="true" />
              <p className="text-sm">Loading topics...</p>
            </div>
          ) : signedIn === false ? (
            <div className="mt-8 border border-rule p-5">
              <p className="text-[15px] leading-relaxed">
                Sign in first, then choose your topics. Reading the full
                briefing stays free either way.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-flex min-h-11 items-center bg-signal px-5 text-sm font-semibold text-paper"
              >
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-6 text-sm font-semibold">
                {plan === "pro"
                  ? "Pro includes every topic."
                  : `Free includes up to ${FREE_TOPIC_LIMIT} topics. Pro, coming soon, unlocks every topic plus the tools library.`}
              </p>
              <p className="mt-1 text-[13px] text-steel" role="status">
                {selected.size} of {limit} picked
                {selectedTopics.length > 0
                  ? `: ${selectedTopics.map((topic) => topic.name).join(", ")}`
                  : ""}
              </p>

              <div className="mt-4 border-t border-rule">
                {topics.map((topic) => {
                  const active = selected.has(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => toggle(topic)}
                      aria-pressed={active}
                      className="flex w-full items-start justify-between gap-4 border-b border-rule py-4 text-left"
                    >
                      <span>
                        <span className="font-display block text-lg font-bold leading-tight">
                          {topic.name}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-steel">
                          {topic.tagline}
                          {topic.is_core ? "" : " New topic, starts with tomorrow briefing."}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center border ${
                          active
                            ? "border-signal bg-signal text-paper"
                            : "border-rule text-transparent"
                        }`}
                      >
                        <Check size={16} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {message && (
                <p role="status" className="mt-5 border border-rule bg-wash px-4 py-3 text-sm leading-relaxed">
                  {message}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="flex min-h-12 items-center gap-2 bg-signal px-6 text-sm font-semibold text-paper disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  )}
                  Save my topics
                </button>
                <Link href="/" className="wire-link text-sm font-medium">
                  Read the full briefing instead
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
