import "server-only";
import { cache } from "react";
import { lessonContentSchema, type LessonContent, type SkillLevel } from "@/lib/content/schema";
import { createClient } from "@/lib/supabase/server";

export type SubjectSummary = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  courses: { id: string; slug: string; title: string; level: SkillLevel; lessonCount: number; minutes: number }[];
  lessonCount: number;
};

export type LessonRef = { id: string; slug: string; title: string; summary: string; minutes: number; xp: number };
export type ModuleWithLessons = { id: string; slug: string; title: string; summary: string; lessons: LessonRef[] };
export type QuizRef = { id: string; slug: string; title: string; description: string; kind: string; timeLimit: number | null; questionCount: number; xp: number; moduleId: string | null; lessonId: string | null; courseId: string | null };
export type CourseDetail = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  level: SkillLevel;
  minutes: number;
  isPro: boolean;
  subject: { id: string; slug: string; name: string; icon: string };
  modules: ModuleWithLessons[];
  quizzes: QuizRef[];
};

type QuizRow = { id: string; slug: string; title: string; description: string; kind: string; time_limit_seconds: number | null; xp_reward: number; module_id: string | null; lesson_id: string | null; course_id: string | null; quiz_questions: { count: number }[] };
const toQuiz = (q: QuizRow): QuizRef => ({ id: q.id, slug: q.slug, title: q.title, description: q.description, kind: q.kind, timeLimit: q.time_limit_seconds, xp: q.xp_reward, moduleId: q.module_id, lessonId: q.lesson_id, courseId: q.course_id, questionCount: q.quiz_questions?.[0]?.count ?? 0 });
const QUIZ_COLS = "id, slug, title, description, kind, time_limit_seconds, xp_reward, module_id, lesson_id, course_id, quiz_questions(count)";

export const LEVELS: SkillLevel[] = ["beginner", "intermediate", "advanced"];
export const LEVEL_LABEL: Record<SkillLevel, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

/** All published subjects with their published courses and lesson counts. */
export const listSubjects = cache(async (): Promise<SubjectSummary[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subjects")
    .select("id, slug, name, tagline, description, icon, accent, courses(id, slug, title, level, sort_order, is_published, modules(is_published, lessons(estimated_minutes, is_published)))")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw new Error("Could not load the course catalogue");
  return (data ?? []).map((s) => {
    const courses = (s.courses ?? [])
      .filter((c) => c.is_published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((c) => {
        const lessons = (c.modules ?? []).filter((m) => m.is_published).flatMap((m) => (m.lessons ?? []).filter((l) => l.is_published));
        return { id: c.id, slug: c.slug, title: c.title, level: c.level, lessonCount: lessons.length, minutes: lessons.reduce((n, l) => n + l.estimated_minutes, 0) };
      });
    return { id: s.id, slug: s.slug, name: s.name, tagline: s.tagline, description: s.description, icon: s.icon, accent: s.accent, courses, lessonCount: courses.reduce((n, c) => n + c.lessonCount, 0) };
  });
});

export const getSubject = cache(async (slug: string) => {
  const subjects = await listSubjects();
  const subject = subjects.find((s) => s.slug === slug);
  if (!subject) return null;
  const supabase = await createClient();
  const [{ data: quizzes }, { data: challenges }, { data: resources }] = await Promise.all([
    supabase.from("quizzes").select(QUIZ_COLS).eq("subject_id", subject.id).eq("is_published", true).in("kind", ["chapter", "final", "practice", "interview"]).order("sort_order"),
    supabase.from("challenges").select("engine", { count: "exact" }).eq("subject_id", subject.id).eq("is_published", true),
    supabase.from("resources").select("id, slug, title, description, url, storage_path, file_type").eq("subject_id", subject.id).eq("is_published", true).order("title"),
  ]);
  return {
    subject,
    quizzes: ((quizzes ?? []) as unknown as QuizRow[]).map(toQuiz),
    challengeCount: challenges?.length ?? 0,
    challengeEngine: challenges?.[0]?.engine ?? null,
    resources: resources ?? [],
  };
});

export const getCourse = cache(async (subjectSlug: string, courseSlug: string): Promise<CourseDetail | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select(
      "id, slug, title, summary, description, level, estimated_minutes, is_pro, subjects!inner(id, slug, name, icon), modules(id, slug, title, summary, sort_order, is_published, lessons(id, slug, title, summary, estimated_minutes, xp_reward, sort_order, is_published))",
    )
    .eq("slug", courseSlug)
    .eq("subjects.slug", subjectSlug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error("Could not load this course");
  if (!data) return null;
  const { data: quizzes } = await supabase.from("quizzes").select(QUIZ_COLS).eq("course_id", data.id).eq("is_published", true).order("sort_order");
  const subject = data.subjects as unknown as CourseDetail["subject"];
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    description: data.description,
    level: data.level,
    minutes: data.estimated_minutes,
    isPro: data.is_pro,
    subject,
    modules: (data.modules ?? [])
      .filter((m) => m.is_published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((m) => ({
        id: m.id,
        slug: m.slug,
        title: m.title,
        summary: m.summary,
        lessons: (m.lessons ?? [])
          .filter((l) => l.is_published)
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((l) => ({ id: l.id, slug: l.slug, title: l.title, summary: l.summary, minutes: l.estimated_minutes, xp: l.xp_reward })),
      })),
    quizzes: ((quizzes ?? []) as unknown as QuizRow[]).map(toQuiz),
  };
});

export type LessonPage = {
  course: CourseDetail;
  module: ModuleWithLessons;
  lesson: LessonRef;
  content: LessonContent;
  prev: (LessonRef & { href: string }) | null;
  next: (LessonRef & { href: string }) | null;
  topicQuiz: QuizRef | null;
};

export const getLesson = cache(async (subjectSlug: string, courseSlug: string, lessonSlug: string): Promise<LessonPage | null> => {
  const course = await getCourse(subjectSlug, courseSlug);
  if (!course) return null;
  const flat = course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m })));
  const i = flat.findIndex((l) => l.slug === lessonSlug);
  if (i < 0) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("content").eq("id", flat[i].id).single();
  const parsed = lessonContentSchema.safeParse(data?.content);
  if (!parsed.success) throw new Error("This lesson's content is invalid. An editor has been notified.");
  const href = (l: LessonRef) => `/courses/${subjectSlug}/${courseSlug}/${l.slug}`;
  const { module, ...lesson } = flat[i];
  return {
    course,
    module,
    lesson,
    content: parsed.data,
    prev: i > 0 ? { ...flat[i - 1], href: href(flat[i - 1]) } : null,
    next: i < flat.length - 1 ? { ...flat[i + 1], href: href(flat[i + 1]) } : null,
    topicQuiz: course.quizzes.find((q) => q.kind === "topic" && q.lessonId === lesson.id) ?? null,
  };
});

/** Completed lesson ids for the signed-in learner (empty for visitors). */
export async function getCompletedLessonIds(userId: string | null, lessonIds?: string[]): Promise<Set<string>> {
  if (!userId) return new Set();
  const supabase = await createClient();
  let q = supabase.from("lesson_progress").select("lesson_id").eq("user_id", userId).not("completed_at", "is", null);
  if (lessonIds) q = q.in("lesson_id", lessonIds);
  const { data } = await q;
  return new Set((data ?? []).map((r) => r.lesson_id));
}

export async function getPassedQuizIds(userId: string | null): Promise<Set<string>> {
  if (!userId) return new Set();
  const supabase = await createClient();
  const { data } = await supabase.from("quiz_attempts").select("quiz_id").eq("user_id", userId).eq("passed", true);
  return new Set((data ?? []).map((r) => r.quiz_id));
}

export async function getBookmarkState(userId: string | null, entityType: "lesson" | "question" | "challenge", entityId: string) {
  if (!userId) return { bookmark: false, revision: false };
  const supabase = await createClient();
  const { data } = await supabase.from("bookmarks").select("list").eq("user_id", userId).eq("entity_type", entityType).eq("entity_id", entityId);
  const lists = new Set((data ?? []).map((r) => r.list));
  return { bookmark: lists.has("bookmark"), revision: lists.has("revision") };
}
