import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, Download, NotebookText, Terminal } from "lucide-react";
import { QuizCard } from "@/components/catalog/quiz-card";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getViewer } from "@/lib/auth/session";
import { getCompletedLessonIds, getPassedQuizIds, getSubject, LEVEL_LABEL, LEVELS } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ subject: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getSubject((await params).subject);
  if (!data) return {};
  return { title: `${data.subject.name} courses`, description: data.subject.description, alternates: { canonical: `/courses/${data.subject.slug}` } };
}

const PRACTICE_HREF: Record<string, string> = { sql: "/practice/sql", excel: "/practice/excel", python: "/practice/python", powerbi: "/practice/powerbi" };

export default async function SubjectPage({ params }: Props) {
  const data = await getSubject((await params).subject);
  if (!data) notFound();
  const { subject, quizzes, challengeCount, challengeEngine, resources } = data;
  const viewer = await getViewer();

  // Lesson ids per course, for per-course progress.
  const supabase = await createClient();
  const { data: lessons } = await supabase.from("lessons").select("id, modules!inner(course_id, courses!inner(subject_id))").eq("modules.courses.subject_id", subject.id).eq("is_published", true);
  const done = await getCompletedLessonIds(viewer?.id ?? null);
  const passed = await getPassedQuizIds(viewer?.id ?? null);
  const doneByCourse: Record<string, number> = {};
  for (const l of lessons ?? []) {
    const cid = (l.modules as unknown as { course_id: string }).course_id;
    if (done.has(l.id)) doneByCourse[cid] = (doneByCourse[cid] ?? 0) + 1;
  }
  const totalDone = Object.values(doneByCourse).reduce((a, b) => a + b, 0);
  const firstCourse = subject.courses[0];
  const resume = subject.courses.find((c) => (doneByCourse[c.id] ?? 0) < c.lessonCount) ?? firstCourse;
  const finals = quizzes.filter((q) => q.kind === "final");
  const chapters = quizzes.filter((q) => q.kind === "chapter");

  return (
    <PageShell>
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
        <Link href="/courses" className="hover:text-foreground">
          Courses
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <span className="text-foreground">{subject.name}</span>
      </nav>

      <header className="mb-10 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-end">
        <div className="flex items-start gap-5">
          <SubjectIcon icon={subject.icon} accent={subject.accent} size="lg" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{subject.name}</h1>
            <p className="mt-2 max-w-2xl text-muted">{subject.description}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          {viewer ? (
            <>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-muted">Your progress</span>
                <span className="font-medium tabular-nums">
                  {totalDone}/{subject.lessonCount} lessons
                </span>
              </div>
              <Progress value={subject.lessonCount ? (totalDone / subject.lessonCount) * 100 : 0} label={`${subject.name} progress`} />
            </>
          ) : (
            <p className="text-sm text-muted">Sign in to track your progress and earn XP as you learn.</p>
          )}
          {resume && (
            <Button asChild className="mt-4 w-full">
              <Link href={`/courses/${subject.slug}/${resume.slug}`}>
                {totalDone > 0 ? "Continue learning" : "Start learning"} <ArrowRight aria-hidden />
              </Link>
            </Button>
          )}
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-10">
          {LEVELS.map((level) => {
            const courses = subject.courses.filter((c) => c.level === level);
            return (
              <section key={level} aria-labelledby={`level-${level}`}>
                <div className="mb-3 flex items-center gap-3">
                  <h2 id={`level-${level}`} className="text-lg font-semibold">
                    {LEVEL_LABEL[level]}
                  </h2>
                  <div className="h-px flex-1 bg-border" />
                </div>
                {courses.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-4 py-5 text-sm text-muted">{LEVEL_LABEL[level]} courses for {subject.name} are being written and are not published yet.</p>
                ) : (
                  <ul className="stagger flex flex-col gap-3">
                    {courses.map((c) => {
                      const n = Math.min(doneByCourse[c.id] ?? 0, c.lessonCount);
                      return (
                        <li key={c.id}>
                          <Link href={`/courses/${subject.slug}/${c.slug}`} className="focus-ring group flex flex-col gap-3 lift rounded-xl border border-border bg-card p-4 hover:border-primary/50 sm:flex-row sm:items-center">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium group-hover:text-primary">{c.title}</p>
                              <p className="mt-0.5 text-xs text-muted">
                                {c.lessonCount} lessons · about {Math.max(1, Math.round(c.minutes / 60 * 2) / 2)} h
                              </p>
                            </div>
                            <div className="flex items-center gap-3 sm:w-48">
                              {n === c.lessonCount && c.lessonCount > 0 ? (
                                <Badge variant="success">Completed</Badge>
                              ) : (
                                <>
                                  <Progress value={(n / Math.max(1, c.lessonCount)) * 100} label={`${c.title} progress`} />
                                  <span className="shrink-0 text-xs tabular-nums text-muted">
                                    {n}/{c.lessonCount}
                                  </span>
                                </>
                              )}
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        <aside className="flex flex-col gap-8">
          <section className="rounded-2xl border border-border bg-card p-5">
            <NotebookText className="mb-3 size-5 text-primary" aria-hidden />
            <h2 className="font-medium">Study notes</h2>
            <p className="mt-1 text-sm text-muted">Revision notes, a cheat sheet and a glossary from every {subject.name} lesson, ready to print.</p>
            <Button asChild variant="secondary" size="sm" className="mt-4">
              <Link href={`/study/${subject.slug}`}>Open study notes</Link>
            </Button>
          </section>
          {finals.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted">Final assessment</h2>
              <div className="flex flex-col gap-2">
                {finals.map((q) => (
                  <QuizCard key={q.id} quiz={q} passed={passed.has(q.id)} compact />
                ))}
              </div>
            </section>
          )}
          {chapters.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted">Chapter tests</h2>
              <div className="flex flex-col gap-2">
                {chapters.map((q) => (
                  <QuizCard key={q.id} quiz={q} passed={passed.has(q.id)} compact />
                ))}
              </div>
            </section>
          )}
          {challengeCount > 0 && challengeEngine && (
            <section className="rounded-2xl border border-border bg-card p-5">
              <Terminal className="mb-3 size-5 text-primary" aria-hidden />
              <h2 className="font-medium">Hands-on practice</h2>
              <p className="mt-1 text-sm text-muted">{challengeCount} challenges checked automatically against hidden test data.</p>
              <Button asChild variant="secondary" size="sm" className="mt-4">
                <Link href={PRACTICE_HREF[challengeEngine] ?? "/practice"}>Open the playground</Link>
              </Button>
            </section>
          )}
          {resources.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted">Datasets and resources</h2>
              <ul className="flex flex-col gap-1">
                {resources.map((r) => (
                  <li key={r.id}>
                    <a href={r.url ?? "#"} download className="focus-ring flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface">
                      <Download className="size-4 text-muted" aria-hidden />
                      <span className="truncate">{r.title}</span>
                      {r.file_type && <span className="ml-auto text-xs uppercase text-muted">{r.file_type}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
