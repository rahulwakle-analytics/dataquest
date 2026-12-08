import "server-only";
import { cache } from "react";
import type { PowerBiExercise } from "@/content/powerbi-practice";
import type { PythonChallenge } from "@/content/python-challenges";
import type { SheetChallenge } from "@/content/sheet-challenges";
import type { SqlChallenge } from "@/content/sql-challenges";
import { createClient } from "@/lib/supabase/server";

type PayloadOf = { sql: SqlChallenge; excel: SheetChallenge; python: PythonChallenge; powerbi: PowerBiExercise };
export type Engine = keyof PayloadOf;

/**
 * Published practice challenges, read from the database. The payload keeps the engine-specific
 * spec (sheet, setup code, reference solution) that the in-browser checkers need.
 */
export const listChallenges = cache(async <E extends Engine>(engine: E): Promise<(PayloadOf[E] & { id: string; xp: number })[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("challenges").select("id, slug, xp_reward, payload").eq("engine", engine).eq("is_published", true).order("sort_order");
  if (error) throw new Error("Could not load practice challenges");
  return (data ?? []).map((c) => ({ ...(c.payload as unknown as PayloadOf[E]), slug: c.slug, id: c.id, xp: c.xp_reward }));
});

export async function getChallenge<E extends Engine>(engine: E, slug: string) {
  const all = await listChallenges(engine);
  const i = all.findIndex((c) => c.slug === slug);
  return i < 0 ? null : { challenge: all[i], next: all[i + 1] ?? null, index: i };
}

export const xpMap = (items: { difficulty: string; xp: number }[]) =>
  Object.fromEntries(["Easy", "Medium", "Hard"].map((d) => [d, items.find((i) => i.difficulty === d)?.xp ?? 0])) as Record<"Easy" | "Medium" | "Hard", number>;
