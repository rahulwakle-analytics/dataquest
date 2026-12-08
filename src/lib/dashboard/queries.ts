import "server-only";
import type { Viewer } from "@/lib/auth/session";
import { lessonLinks } from "@/lib/quiz/queries";
import { createClient } from "@/lib/supabase/server";

export type LearningStats = {
  xp_today: number;
  xp_week: number;
  lessons_week: number;
  lessons_total: number;
  quizzes_passed: number;
  attempts: number;
  avg_accuracy: number | null;
  challenges_solved: number;
  badges: number;
  streak: number;
  active_today: boolean;
  active_days: string[];
};

export type ContinueItem = {
  courseId: string;
  courseTitle: string;
  courseHref: string;
  subjectName: string;
  subjectIcon: string;
  subjectAccent: string;
  total: number;
  done: number;
  next: { title: string; href: string; minutes: number } | null;
  lastAccessed: string;
  completed: boolean;
};

export async function getStats(): Promise<LearningStats> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_learning_stats");
  return data as unknown as LearningStats;
}

/** Enrolled courses with real progress and the next lesson to take. */
export async function getEnrolledCourses(viewer: Viewer): Promise<ContinueItem[]> {
  const supabase = await createClient();
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select(
      "course_id, last_lesson_id, last_accessed_at, completed_at, courses!inner(slug, title, subjects!inner(slug, name, icon, accent), modules(sort_order, is_published, lessons(id, slug, title, estimated_minutes, sort_order, is_published)))",
    )
    .eq("user_id", viewer.id)
    .order("last_accessed_at", { ascending: false });
  if (!enrollments?.length) return [];
  const { data: progress } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", viewer.id).not("completed_at", "is", null);
  const done = new Set((progress ?? []).map((p) => p.lesson_id));
  return enrollments.map((e) => {
    const c = e.courses as unknown as {
      slug: string;
      title: string;
      subjects: { slug: string; name: string; icon: string; accent: string };
      modules: { sort_order: number; is_published: boolean; lessons: { id: string; slug: string; title: string; estimated_minutes: number; sort_order: number; is_published: boolean }[] }[];
    };
    const lessons = c.modules
      .filter((m) => m.is_published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .flatMap((m) => m.lessons.filter((l) => l.is_published).sort((a, b) => a.sort_order - b.sort_order));
    const base = `/courses/${c.subjects.slug}/${c.slug}`;
    // Next: the last visited lesson if unfinished, otherwise the first unfinished lesson.
    const last = lessons.find((l) => l.id === e.last_lesson_id && !done.has(l.id));
    const nextLesson = last ?? lessons.find((l) => !done.has(l.id)) ?? null;
    const n = lessons.filter((l) => done.has(l.id)).length;
    return {
      courseId: e.course_id,
      courseTitle: c.title,
      courseHref: base,
      subjectName: c.subjects.name,
      subjectIcon: c.subjects.icon,
      subjectAccent: c.subjects.accent,
      total: lessons.length,
      done: n,
      next: nextLesson ? { title: nextLesson.title, href: `${base}/${nextLesson.slug}`, minutes: nextLesson.estimated_minutes } : null,
      lastAccessed: e.last_accessed_at,
      completed: lessons.length > 0 && n === lessons.length,
    };
  });
}

/** First lesson of the catalogue's first beginner course, for learners who have not started anything. */
export async function getStarterLesson(): Promise<{ title: string; href: string; course: string; minutes: number } | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("slug, title, sort_order, subjects!inner(slug, sort_order, is_published), modules(sort_order, is_published, lessons(slug, title, estimated_minutes, sort_order, is_published))")
    .eq("is_published", true)
    .eq("level", "beginner")
    .eq("subjects.is_published", true);
  const courses = (data ?? [])
    .map((c) => ({ ...c, subject: c.subjects as unknown as { slug: string; sort_order: number } }))
    .sort((a, b) => a.subject.sort_order - b.subject.sort_order || a.sort_order - b.sort_order);
  for (const c of courses) {
    const lesson = (c.modules ?? [])
      .filter((m) => m.is_published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .flatMap((m) => (m.lessons ?? []).filter((l) => l.is_published).sort((a, b) => a.sort_order - b.sort_order))[0];
    if (lesson) return { title: lesson.title, href: `/courses/${c.subject.slug}/${c.slug}/${lesson.slug}`, course: c.title, minutes: lesson.estimated_minutes };
  }
  return null;
}

export type WeakTopic = { subject: string; topic: string; accuracy: number; total: number; lesson: { href: string; title: string } | null };

/** Topics under 70% accuracy across at least two answered questions. */
export async function getWeakTopics(limit = 5): Promise<WeakTopic[]> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_topic_performance");
  const weak = (data ?? []).filter((t) => t.total >= 2 && Number(t.accuracy) < 70).sort((a, b) => Number(a.accuracy) - Number(b.accuracy)).slice(0, limit);
  const links = await lessonLinks(weak.map((w) => w.lesson_id).filter((x): x is string => Boolean(x)));
  return weak.map((w) => ({ subject: w.subject_name, topic: w.topic, accuracy: Number(w.accuracy), total: w.total, lesson: w.lesson_id ? (links[w.lesson_id] ?? null) : null }));
}

export async function getRecentAttempts(viewer: Viewer, limit = 5) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("quiz_attempts")
    .select("id, submitted_at, accuracy, passed, quizzes(title, slug, kind)")
    .eq("user_id", viewer.id)
    .not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((a) => ({ id: a.id, submittedAt: a.submitted_at!, accuracy: Number(a.accuracy), passed: Boolean(a.passed), quiz: a.quizzes as unknown as { title: string; slug: string; kind: string } }));
}

export async function getRecentActivity(viewer: Viewer, limit = 8) {
  const supabase = await createClient();
  const { data } = await supabase.from("activity_events").select("id, kind, title, href, created_at").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(limit);
  return data ?? [];
}
