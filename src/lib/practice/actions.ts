"use server";

import { z } from "zod";
import { getViewer } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({ engine: z.enum(["sql", "excel", "python", "powerbi"]), slug: z.string().regex(/^[a-z0-9-]+$/).max(80) });

/**
 * Records a challenge the in-browser engine has verified. XP is granted once per challenge by the
 * database, which also rate-limits submissions. Signed-out learners keep local progress only.
 */
export async function recordChallengeSolve(engine: string, slug: string): Promise<{ xp: number } | null> {
  const parsed = schema.safeParse({ engine, slug });
  if (!parsed.success || !(await getViewer())) return null;
  const supabase = await createClient();
  const { data: ch } = await supabase.from("challenges").select("id").eq("engine", parsed.data.engine).eq("slug", parsed.data.slug).eq("is_published", true).maybeSingle();
  if (!ch) return null;
  const { data, error } = await supabase.rpc("record_challenge_solve", { p_challenge_id: ch.id });
  if (error) return null;
  return { xp: (data as { xp_awarded: number }).xp_awarded };
}

/** The signed-in learner's solved challenges as local progress ids (e.g. "practice-sql/top-customers"). */
export async function getSolvedChallengeIds(): Promise<string[]> {
  const viewer = await getViewer();
  if (!viewer) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("challenge_solves").select("challenges(engine, slug)").eq("user_id", viewer.id);
  return (data ?? []).map((r) => {
    const c = r.challenges as unknown as { engine: string; slug: string };
    return `practice-${c.engine}/${c.slug}`;
  });
}
