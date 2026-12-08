import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, BookMarked, Bot, Briefcase, CheckCircle2, ChevronRight, Circle, Clock, Hammer, ListOrdered, MessageSquareQuote, Target } from "lucide-react";
import { Reveal } from "@/components/career/reveal";
import { CodeBlock } from "@/components/learn/code-block";
import { PracticeQuestion } from "@/components/learn/practice-question";
import { BookmarkButtons, CompletionPanel, TrackVisit } from "@/components/lesson/lesson-actions";
import { SheetExercise } from "@/components/practice/sheet-exercise";
import { SheetPlayground } from "@/components/practice/sheet-playground";
import { TableExercise } from "@/components/practice/table-exercise";
import { Badge, difficultyVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FormulaQuestion, Playground, TableQuestion, TextQuestion } from "@/content/types";
import { isMentorConfigured } from "@/lib/ai/mentor";
import { getViewer } from "@/lib/auth/session";
import { getBookmarkState, getCompletedLessonIds, getLesson } from "@/lib/catalog/queries";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ subject: string; course: string; lesson: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, course, lesson } = await params;
  const data = await getLesson(subject, course, lesson);
  if (!data) return {};
  const title = `${data.lesson.title}: ${data.course.subject.name} lesson`;
  return { title, description: data.lesson.summary, alternates: { canonical: `/courses/${subject}/${course}/${lesson}` }, openGraph: { type: "article", title, description: data.lesson.summary } };
}

function Section({ id, title, icon: Icon, children }: { id: string; title: string; icon?: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24">
      <h2 id={`${id}-h`} className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight">
        {Icon && <Icon className="size-5 text-primary" />}
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Renders `inline code` in plain-text lesson paragraphs without allowing HTML. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith("`") && p.endsWith("`") && p.length > 2 ? <code key={i}>{p.slice(1, -1)}</code> : <span key={i}>{p}</span>))}
    </>
  );
}

export default async function LessonPage({ params }: Props) {
  const { subject, course: courseSlug, lesson: lessonSlug } = await params;
  const data = await getLesson(subject, courseSlug, lessonSlug);
  if (!data) notFound();
  const { course, module, lesson, content: c, prev, next, topicQuiz } = data;
  const viewer = await getViewer();
  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const [done, marks] = await Promise.all([getCompletedLessonIds(viewer?.id ?? null, lessonIds), getBookmarkState(viewer?.id ?? null, "lesson", lesson.id)]);
  const path = `/courses/${subject}/${courseSlug}/${lessonSlug}`;
  const loginHref = `/login?next=${encodeURIComponent(path)}`;
  const lang = c.language;
  const progressKey = `${subject}/${lessonSlug}`;

  const toc = [
    { id: "objectives", label: "Objectives", show: true },
    { id: "explanation", label: "Explanation", show: true },
    { id: "key-terms", label: "Key terms", show: c.keyTerms.length > 0 },
    { id: "steps", label: "Step by step", show: c.steps.length > 0 },
    { id: "syntax", label: "Syntax", show: Boolean(c.syntax) },
    { id: "examples", label: "Worked examples", show: c.examples.length > 0 },
    { id: "scenario", label: "Business scenario", show: Boolean(c.scenario) },
    { id: "mistakes", label: "Common mistakes", show: c.mistakes.length > 0 },
    { id: "practice", label: "Practice", show: c.practice.length > 0 },
    { id: "interview", label: "Interview questions", show: c.interview.length > 0 },
    { id: "summary", label: "Summary", show: true },
  ].filter((t) => t.show);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-10 xl:grid-cols-[260px_1fr_200px]">
      <TrackVisit lessonId={lesson.id} enabled={Boolean(viewer)} />

      {/* Syllabus */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
          <Link href={`/courses/${subject}/${courseSlug}`} className="mb-4 flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
            <ArrowLeft className="size-3.5" aria-hidden /> {course.title}
          </Link>
          <nav aria-label="Course lessons" className="flex flex-col gap-5">
            {course.modules.map((m) => (
              <div key={m.id}>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted/80">{m.title}</p>
                <ul className="flex flex-col gap-0.5">
                  {m.lessons.map((l) => (
                    <li key={l.id}>
                      <Link
                        href={`/courses/${subject}/${courseSlug}/${l.slug}`}
                        aria-current={l.id === lesson.id ? "page" : undefined}
                        className={cn("focus-ring flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm", l.id === lesson.id ? "bg-primary/10 text-foreground" : "text-muted hover:bg-surface hover:text-foreground")}
                      >
                        {done.has(l.id) ? <CheckCircle2 className="size-4 shrink-0 text-success" aria-label="Completed" /> : <Circle className="size-4 shrink-0 text-muted/50" aria-hidden />}
                        <span className="truncate">{l.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <article className="min-w-0">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href={`/courses/${subject}`} className="hover:text-foreground">
            {course.subject.name}
          </Link>
          <ChevronRight className="size-3.5" aria-hidden />
          <Link href={`/courses/${subject}/${courseSlug}`} className="hover:text-foreground">
            {course.title}
          </Link>
          <ChevronRight className="size-3.5" aria-hidden />
          <span>{module.title}</span>
        </nav>
        <h1 className="text-3xl font-semibold tracking-tight">{lesson.title}</h1>
        <p className="mt-2 text-lg text-muted">{lesson.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden /> {lesson.minutes} min
          </span>
          <span>+{lesson.xp} XP on completion</span>
          {done.has(lesson.id) && (
            <Badge variant="success">
              <CheckCircle2 className="size-3" aria-hidden /> Completed
            </Badge>
          )}
        </div>
        <div className="mt-5">
          <BookmarkButtons lessonId={lesson.id} initial={marks} signedIn={Boolean(viewer)} loginHref={loginHref} />
        </div>

        <div className="mt-10 flex flex-col gap-12">
          <Section id="objectives" title="What you will learn" icon={Target}>
            <ul className="grid gap-2">
              {c.objectives.map((o) => (
                <li key={o} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    <Inline text={o} />
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="explanation" title="Explanation">
            <div className="prose-lesson flex flex-col gap-4">
              {c.explanation.map((p, i) => (
                <p key={i}>
                  <Inline text={p} />
                </p>
              ))}
            </div>
          </Section>

          {c.keyTerms.length > 0 && (
            <Section id="key-terms" title="Key terms" icon={BookMarked}>
              <dl className="grid gap-3 sm:grid-cols-2">
                {c.keyTerms.map((t) => (
                  <div key={t.term} className="rounded-xl border border-border bg-card p-4">
                    <dt className="font-medium text-primary">{t.term}</dt>
                    <dd className="mt-1 text-sm text-muted">
                      <Inline text={t.definition} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>
          )}

          {c.steps.length > 0 && (
            <Section id="steps" title="Step by step" icon={ListOrdered}>
              <ol className="flex flex-col gap-4">
                {c.steps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{i + 1}</span>
                    <div>
                      <p className="font-medium">{s.title}</p>
                      <p className="mt-1 text-muted">
                        <Inline text={s.body} />
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {c.syntax && (
            <Section id="syntax" title="Syntax">
              <CodeBlock code={c.syntax} lang={c.syntaxLanguage ?? lang} />
            </Section>
          )}

          {c.examples.length > 0 && (
            <Section id="examples" title="Worked examples">
              <div className="flex flex-col gap-6">
                {c.examples.map((ex) => (
                  <div key={ex.title}>
                    <h3 className="font-medium">{ex.title}</h3>
                    {ex.code && <CodeBlock code={ex.code} lang={ex.language ?? lang} className="mt-2" />}
                    <p className="mt-2 text-sm text-muted">
                      <Inline text={ex.note} />
                    </p>
                  </div>
                ))}
              </div>
              {c.playground && (
                <div className="mt-8">
                  <SheetPlayground playground={c.playground as unknown as Playground} />
                </div>
              )}
            </Section>
          )}

          {c.scenario && (
            <Section id="scenario" title="Business scenario" icon={Briefcase}>
              <div className="rounded-2xl border border-border bg-surface/60 p-5">
                <h3 className="font-medium">{c.scenario.title}</h3>
                <p className="mt-2 text-muted">
                  <Inline text={c.scenario.body} />
                </p>
                {c.scenario.code && <CodeBlock code={c.scenario.code} lang={c.scenario.language ?? lang} className="mt-4 bg-card" />}
              </div>
            </Section>
          )}

          {c.mistakes.length > 0 && (
            <Section id="mistakes" title="Common mistakes" icon={AlertTriangle}>
              <ul className="flex flex-col gap-3">
                {c.mistakes.map((m) => (
                  <li key={m.mistake} className="rounded-xl border border-border bg-card p-4">
                    <p className="font-medium">
                      <Inline text={m.mistake} />
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      <span className="font-medium text-success">Fix: </span>
                      <Inline text={m.fix} />
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {c.practice.length > 0 && (
            <Section id="practice" title="Practice" icon={Hammer}>
              <p className="mb-4 text-sm text-muted">Try these before the quiz. Formula and table exercises are checked automatically in your browser.</p>
              <div className="flex flex-col gap-4">
                {c.practice.map((q, i) =>
                  q.kind === "formula" ? (
                    <SheetExercise key={q.title} topicId={progressKey} index={i} question={q as unknown as FormulaQuestion} />
                  ) : q.kind === "table" ? (
                    <TableExercise key={q.title} topicId={progressKey} index={i} question={q as unknown as TableQuestion} />
                  ) : (
                    <PracticeQuestion key={q.title} index={i} lang={lang} question={q as unknown as TextQuestion} />
                  ),
                )}
              </div>
            </Section>
          )}

          {c.interview.length > 0 && (
            <Section id="interview" title="Interview questions" icon={MessageSquareQuote}>
              <ul className="flex flex-col gap-3">
                {c.interview.map((q) => (
                  <li key={q.q} className="rounded-xl border border-border bg-card p-4">
                    <p className="font-medium">{q.q}</p>
                    <div className="mt-2">
                      <Reveal label="model answer">
                        <p className="text-sm text-muted">{q.a}</p>
                      </Reveal>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section id="summary" title="Summary and next step">
            {c.summary.length > 0 && (
              <ul className="mb-6 flex flex-col gap-2">
                {c.summary.map((s) => (
                  <li key={s} className="flex gap-2.5 text-muted">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                    <Inline text={s} />
                  </li>
                ))}
              </ul>
            )}
            <CompletionPanel completed={done.has(lesson.id)} quizHref={topicQuiz ? `/quizzes/${topicQuiz.slug}` : null} quizQuestions={topicQuiz?.questionCount ?? 0} signedIn={Boolean(viewer)} loginHref={loginHref} />
            {isMentorConfigured() && (
              <Link
                href={viewer ? `/mentor?lesson=${lesson.id}` : `/login?next=${encodeURIComponent(`/mentor?lesson=${lesson.id}`)}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <Bot className="size-4" aria-hidden="true" /> Stuck? Ask the AI mentor about this lesson
              </Link>
            )}
          </Section>
        </div>

        <nav aria-label="Lesson navigation" className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? (
            <Link href={prev.href} className="focus-ring group rounded-xl border border-border p-4 hover:border-primary/50">
              <span className="flex items-center gap-1 text-xs text-muted">
                <ArrowLeft className="size-3" aria-hidden /> Previous
              </span>
              <span className="mt-1 block font-medium group-hover:text-primary">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={next.href} className="focus-ring group rounded-xl border border-border p-4 text-right hover:border-primary/50">
              <span className="flex items-center justify-end gap-1 text-xs text-muted">
                Next <ArrowRight className="size-3" aria-hidden />
              </span>
              <span className="mt-1 block font-medium group-hover:text-primary">{next.title}</span>
            </Link>
          ) : (
            <Button asChild variant="secondary" className="h-auto justify-end p-4">
              <Link href={`/courses/${subject}/${courseSlug}`}>Back to course overview</Link>
            </Button>
          )}
        </nav>
      </article>

      {/* On this page */}
      <aside className="hidden xl:block">
        <nav aria-label="On this page" className="sticky top-24">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted/80">On this page</p>
          <ul className="flex flex-col gap-1 text-sm">
            {toc.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`} className="text-muted hover:text-foreground">
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
          {topicQuiz && (
            <Link href={`/quizzes/${topicQuiz.slug}`} className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
              Take the topic quiz
            </Link>
          )}
        </nav>
      </aside>
    </div>
  );
}
