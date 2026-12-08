import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const getQuizBySlug = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("quizzes")
    .select("id, slug, title, description, kind, difficulty, time_limit_seconds, pass_percent, feedback_mode, xp_reward, subject_id, course_id, module_id, lesson_id, subjects(slug, name, icon, accent), question_count")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!data) return null;
  return { ...data, subject: data.subjects as unknown as { slug: string; name: string; icon: string; accent: string }, questionCount: data.question_count };
});

/** Builds a link to a lesson from its id (for "review this lesson" recommendations). */
export async function lessonLinks(ids: string[]): Promise<Record<string, { href: string; title: string }>> {
  if (!ids.length) return {};
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("id, slug, title, modules!inner(courses!inner(slug, subjects!inner(slug)))").in("id", ids);
  const out: Record<string, { href: string; title: string }> = {};
  for (const l of data ?? []) {
    const m = l.modules as unknown as { courses: { slug: string; subjects: { slug: string } } };
    out[l.id] = { title: l.title, href: `/courses/${m.courses.subjects.slug}/${m.courses.slug}/${l.slug}` };
  }
  return out;
}
