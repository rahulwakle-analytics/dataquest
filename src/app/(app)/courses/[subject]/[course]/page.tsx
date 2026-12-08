import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, ChevronRight, Circle, Clock, PlayCircle } from "lucide-react";
import { QuizCard } from "@/components/catalog/quiz-card";
import { PageShell } from "@/components/page-shell";
import { Badge, difficultyVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getViewer } from "@/lib/auth/session";
import { getCompletedLessonIds, getCourse, getPassedQuizIds, LEVEL_LABEL } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ subject: string; course: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, course } = await params;
  const c = await getCourse(subject, course);
  if (!c) return {};
  return { title: `${c.title} | ${c.subject.name}`, description: c.summary, alternates: { canonical: `/courses/${subject}/${course}` } };
}

export default async function CoursePage({ params }: Props) {
  const { subject, course: courseSlug } = await params;
  const course = await getCourse(subject, courseSlug);
  if (!course) notFound();
  const viewer = await getViewer();
  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const [done, passed] = await Promise.all([getCompletedLessonIds(viewer?.id ?? null, lessonIds), getPassedQuizIds(viewer?.id ?? null)]);
  let lastLessonId: string | null = null;
  if (viewer) {
    const supabase = await createClient();
    const { data } = await supabase.from("enrollments").select("last_lesson_id").eq("user_id", viewer.id).eq("course_id", course.id).maybeSingle();
    lastLessonId = data?.last_lesson_id ?? null;
  }
  const flat = course.modules.flatMap((m) => m.lessons);
  const total = flat.length;
  const completed = flat.filter((l) => done.has(l.id)).length;
  const nextLesson = flat.find((l) => !done.has(l.id) && l.id === lastLessonId) ?? flat.find((l) => !done.has(l.id)) ?? flat[0];
  const lessonHref = (slug: string) => `/courses/${subject}/${courseSlug}/${slug}`;
  const chapterTests = course.quizzes.filter((q) => q.kind === "chapter");

  return (
    <PageShell>
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/courses" className="hover:text-foreground">
          Courses
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <Link href={`/courses/${subject}`} className="hover:text-foreground">
          {course.subject.name}
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <span className="text-foreground">{course.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <Badge variant={difficultyVariant(LEVEL_LABEL[course.level])}>{LEVEL_LABEL[course.level]}</Badge>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{course.title}</h1>
          <p className="mt-2 max-w-2xl text-muted">{course.summary}</p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            <span>{course.modules.length} modules</span>
            <span>{total} lessons</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden /> about {Math.max(1, Math.round((course.minutes / 60) * 2) / 2)} hours
            </span>
          </p>

          <ol className="mt-10 flex flex-col gap-6">
            {course.modules.map((m, mi) => {
              const test = chapterTests.find((q) => q.moduleId === m.id);
              const mDone = m.lessons.filter((l) => done.has(l.id)).length;
              return (
                <li key={m.id} className="rounded-2xl border border-border bg-card">
                  <div className="flex items-start justify-between gap-4 border-b border-border p-5">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted">Module {mi + 1}</p>
                      <h2 className="mt-1 font-semibold">{m.title}</h2>
                      <p className="mt-1 text-sm text-muted">{m.summary}</p>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-muted">
                      {mDone}/{m.lessons.length}
                    </span>
                  </div>
                  <ul className="divide-y divide-border">
                    {m.lessons.map((l) => {
                      const isDone = done.has(l.id);
                      return (
                        <li key={l.id}>
                          <Link href={lessonHref(l.slug)} className="focus-ring group flex items-center gap-3 px-5 py-3.5 hover:bg-surface/60">
                            {isDone ? <CheckCircle2 className="size-5 shrink-0 text-success" aria-label="Completed" /> : <Circle className="size-5 shrink-0 text-muted/60" aria-label="Not completed" />}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium group-hover:text-primary">{l.title}</span>
                              <span className="block truncate text-xs text-muted">{l.summary}</span>
                            </span>
                            <span className="hidden shrink-0 text-xs text-muted sm:block">{l.minutes} min</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  {test && (
                    <div className="border-t border-border p-3">
                      <QuizCard quiz={test} passed={passed.has(test.id)} compact />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-5">
            {viewer ? (
              <>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-muted">Course progress</span>
                  <span className="font-medium tabular-nums">{total ? Math.round((completed / total) * 100) : 0}%</span>
                </div>
                <Progress value={total ? (completed / total) * 100 : 0} label="Course progress" />
                <p className="mt-2 text-xs text-muted">
                  {completed} of {total} lessons completed
                </p>
              </>
            ) : (
              <p className="text-sm text-muted">Every lesson is free to read. Sign in to save progress, take quizzes and earn XP.</p>
            )}
            {nextLesson && (
              <Button asChild className="mt-4 w-full">
                <Link href={lessonHref(nextLesson.slug)}>
                  <PlayCircle aria-hidden /> {completed === 0 ? "Start course" : completed === total ? "Review course" : "Continue"}
                </Link>
              </Button>
            )}
            {nextLesson && completed > 0 && completed < total && <p className="mt-2 truncate text-center text-xs text-muted">Next: {nextLesson.title}</p>}
          </div>
          <div className="mt-4 rounded-2xl border border-border p-5 text-sm text-muted">
            <p className="font-medium text-foreground">How completion works</p>
            <p className="mt-1">A lesson is complete when you pass its short topic quiz. Finishing every lesson completes the course and earns a 100 XP bonus.</p>
            <Link href={`/courses/${subject}`} className="mt-3 inline-flex items-center gap-1 text-primary hover:underline">
              All {course.subject.name} courses <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
