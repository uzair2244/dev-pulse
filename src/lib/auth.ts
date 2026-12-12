import { createClient } from "@/lib/supabase/client";
import { FALLBACK_TOPICS } from "@/lib/categories";
import type { Profile, Topic } from "@/lib/types";

export interface AuthState {
  userId: string;
  email: string | null;
  profile: Profile | null;
  topics: Topic[];
  interests: string[];
}

export async function loadTopics(): Promise<Topic[]> {
  const supabase = createClient();
  if (!supabase) return FALLBACK_TOPICS;
  const { data, error } = await supabase
    .from("topics")
    .select("id, slug, name, tagline, sort_order, is_core")
    .order("sort_order", { ascending: true });
  if (error || !data || data.length === 0) return FALLBACK_TOPICS;
  return data as Topic[];
}

export async function loadAuthState(): Promise<AuthState | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // The database trigger creates the profile. This upsert also covers
  // accounts created before the trigger existed.
  await supabase
    .from("profiles")
    .upsert({ id: user.id, email: user.email ?? null }, { onConflict: "id" });

  const [{ data: profile }, topics, { data: picks }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, plan, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    loadTopics(),
    supabase.from("user_topics").select("topic_id").eq("user_id", user.id),
  ]);

  const pickedIds = new Set((picks ?? []).map((row) => row.topic_id as string));
  const interests = topics
    .filter((topic) => pickedIds.has(topic.id))
    .map((topic) => topic.name);

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profile as Profile | null) ?? null,
    topics,
    interests,
  };
}
