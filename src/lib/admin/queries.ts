import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Subjects and lessons for admin pickers (staff can read drafts through RLS). */
export async function subjectAndLessonOptions() {
  const supabase = await createClient();
  const [{ data: subjects }, { data: lessons }] = await Promise.all([
    supabase.from("subjects").select("id, name").order("sort_order"),
    supabase.from("lessons").select("id, title, modules!inner(courses!inner(title, subject_id))").order("title"),
  ]);
  return {
    subjects: (subjects ?? []).map((s) => ({ value: s.id, label: s.name })),
    lessons: (lessons ?? []).map((l) => {
      const c = (l.modules as unknown as { courses: { title: string; subject_id: string } }).courses;
      return { value: l.id, label: `${c.title}: ${l.title}`, subject: c.subject_id };
    }),
  };
}
