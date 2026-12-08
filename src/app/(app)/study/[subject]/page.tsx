import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Clock } from "lucide-react";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { CodeBlock } from "@/components/learn/code-block";
import { InlineCode } from "@/components/learn/inline-code";
import { EmptyState, PageShell } from "@/components/page-shell";
import { PrintButton } from "@/components/study/print-button";
import { Badge } from "@/components/ui/badge";
import { LEVEL_LABEL, LEVELS } from "@/lib/catalog/queries";
import type { SkillLevel } from "@/lib/content/schema";
import {
  getStudyGuide,
  glossary,
  lessonsOf,
  type StudyCourse,
  type StudyLesson,
} from "@/lib/study/queries";
import { cn } from "@/lib/utils";

type View = "notes" | "cheatsheet" | "glossary";
const VIEWS: { id: View; label: string }[] = [
  { id: "notes", label: "Revision notes" },
  { id: "cheatsheet", label: "Cheat sheet" },
  { id: "glossary", label: "Glossary" },
];
type Props = {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ view?: string; level?: string }>;
};

const pickView = (v?: string): View =>
  VIEWS.some((x) => x.id === v) ? (v as View) : "notes";
const pickLevel = (l?: string): SkillLevel | null =>
  LEVELS.includes(l as SkillLevel) ? (l as SkillLevel) : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject } = await params;
  const guide = await getStudyGuide(subject);
  if (!guide) return {};
  const title = `${guide.subject.name} study notes`;
  const description = `Revision notes, a cheat sheet and a glossary for ${guide.subject.name}, compiled from every published lesson.`;
  return {
    title,
    description,
    alternates: { canonical: `/study/${subject}` },
    openGraph: { title, description },
  };
}

export default async function StudyGuidePage({ params, searchParams }: Props) {
  const { subject: slug } = await params;
  const sp = await searchParams;
  const guide = await getStudyGuide(slug);
  if (!guide) notFound();
  // Only offer formats this subject has content for (some subjects are concept-only).
  const allLessons = lessonsOf(guide.courses);
  const available = VIEWS.filter(
    (v) =>
      v.id === "notes" ||
      (v.id === "cheatsheet"
        ? allLessons.some((l) => l.syntax)
        : allLessons.some((l) => l.keyTerms.length > 0)),
  );
  const requested = pickView(sp.view);
  const view = available.some((v) => v.id === requested) ? requested : "notes";
  const level = pickLevel(sp.level);
  const { subject } = guide;
  const courses = level
    ? guide.courses.filter((c) => c.level === level)
    : guide.courses;
  const lessons = lessonsOf(courses);
  const terms = glossary(courses);
  const snippets = lessons.filter((l) => l.syntax);
  const levelsPresent = LEVELS.filter((l) =>
    guide.courses.some((c) => c.level === l),
  );

  const href = (v: View, l: SkillLevel | null) => {
    const q = new URLSearchParams();
    if (v !== "notes") q.set("view", v);
    if (l) q.set("level", l);
    const s = q.toString();
    return `/study/${slug}${s ? `?${s}` : ""}`;
  };
  const viewLabel = VIEWS.find((v) => v.id === view)!.label;

  return (
    <PageShell>
      <Link
        href="/study"
        className="focus-ring mb-6 inline-flex items-center gap-1.5 rounded text-sm text-muted hover:text-foreground print:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden /> All study material
      </Link>

      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-4">
          <SubjectIcon
            icon={subject.icon}
            accent={subject.accent}
            size="lg"
            className="print:hidden"
          />
          <div>
            <p className="text-sm font-medium text-primary">
              {viewLabel}
              {level ? ` · ${LEVEL_LABEL[level]}` : ""}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {subject.name} study notes
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {[
                `${lessons.length} lessons`,
                terms.length > 0 && `${terms.length} key terms`,
                snippets.length > 0 && `${snippets.length} syntax references`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
        <PrintButton />
      </header>

      <div className="mb-8 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between print:hidden">
        {available.length > 1 ? (
          <nav
            aria-label="Study format"
            className="flex gap-1 rounded-xl border border-border bg-surface/60 p-1"
          >
            {available.map((v) => (
              <Link
                key={v.id}
                href={href(v.id, level)}
                aria-current={v.id === view ? "page" : undefined}
                className={cn(
                  "focus-ring rounded-lg px-3 py-1.5 text-sm transition-colors",
                  v.id === view
                    ? "bg-card font-medium text-foreground shadow-sm"
                    : "text-muted hover:text-foreground",
                )}
              >
                {v.label}
              </Link>
            ))}
          </nav>
        ) : (
          <span />
        )}
        {levelsPresent.length > 1 && (
          <nav aria-label="Level" className="flex flex-wrap gap-2">
            {[null, ...levelsPresent].map((l) => (
              <Link
                key={l ?? "all"}
                href={href(view, l)}
                aria-current={l === level ? "true" : undefined}
                className={cn(
                  "focus-ring rounded-full border px-3 py-1 text-sm transition-colors",
                  l === level
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border text-muted hover:text-foreground",
                )}
              >
                {l ? LEVEL_LABEL[l] : "All levels"}
              </Link>
            ))}
          </nav>
        )}
      </div>

      {lessons.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          description="There are no published lessons at this level yet. Try another level."
          action={
            <Link
              href={href(view, null)}
              className="text-sm text-primary hover:underline"
            >
              Show all levels
            </Link>
          }
        />
      ) : view === "notes" ? (
        <Notes courses={courses} />
      ) : view === "cheatsheet" ? (
        <CheatSheet lessons={snippets} />
      ) : (
        <Glossary terms={terms} />
      )}

      <p className="mt-12 border-t border-border pt-5 text-xs text-muted">
        Compiled from the published {subject.name} lessons on Analyst Forge.
        Open any lesson for the full explanation, worked examples and practice.
      </p>
    </PageShell>
  );
}

function Notes({ courses }: { courses: StudyCourse[] }) {
  return (
    <div className="flex flex-col gap-14">
      {courses.length > 1 && (
        <nav
          aria-label="Courses in this guide"
          className="rounded-xl border border-border bg-surface/50 p-4 print:hidden"
        >
          <p className="mb-2 text-xs font-medium text-muted">In this guide</p>
          <ol className="grid gap-1.5 text-sm sm:grid-cols-2">
            {courses.map((c) => (
              <li key={c.id}>
                <a
                  href={`#course-${c.slug}`}
                  className="focus-ring rounded hover:text-primary"
                >
                  {c.title}{" "}
                  <span className="text-muted">· {LEVEL_LABEL[c.level]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {courses.map((c) => (
        <section
          key={c.id}
          id={`course-${c.slug}`}
          aria-labelledby={`course-${c.slug}-h`}
          className="scroll-mt-24"
        >
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <h2
              id={`course-${c.slug}-h`}
              className="text-xl font-semibold tracking-tight"
            >
              {c.title}
            </h2>
            <Badge>{LEVEL_LABEL[c.level]}</Badge>
          </div>
          <div className="flex flex-col gap-10">
            {c.modules.map((m) => (
              <div key={m.id}>
                <h3 className="mb-3 text-sm font-medium text-muted">
                  {m.title}
                </h3>
                <div className="flex flex-col gap-4">
                  {m.lessons.map((l) => (
                    <LessonNote key={l.id} lesson={l} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function LessonNote({ lesson: l }: { lesson: StudyLesson }) {
  return (
    <article
      className="study-card rounded-2xl border border-border bg-card p-5 sm:p-6"
      aria-labelledby={`l-${l.id}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 id={`l-${l.id}`} className="text-base font-semibold">
          <Link href={l.href} className="focus-ring rounded hover:text-primary">
            {l.title}
          </Link>
        </h4>
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <Clock className="size-3.5" aria-hidden /> {l.minutes} min lesson
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">{l.summary}</p>

      {l.keyPoints.length > 0 && (
        <ul className="prose-lesson mt-4 flex list-disc flex-col gap-1.5 pl-5 text-[15px] marker:text-primary">
          {l.keyPoints.map((p) => (
            <li key={p}>
              <InlineCode text={p} />
            </li>
          ))}
        </ul>
      )}

      {l.keyTerms.length > 0 && (
        <dl className="mt-5 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(0,180px)_1fr]">
          {l.keyTerms.map((k) => (
            <div key={k.term} className="contents">
              <dt className="font-medium">{k.term}</dt>
              <dd className="text-muted">
                <InlineCode text={k.definition} />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {l.syntax && (
        <CodeBlock
          code={l.syntax.code}
          lang={l.syntax.language}
          className="mt-5"
        />
      )}

      {l.mistakes.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
            <AlertTriangle className="size-4 text-warning" aria-hidden /> Watch
            out for
          </p>
          <ul className="flex flex-col gap-2 text-sm">
            {l.mistakes.map((m) => (
              <li
                key={m.mistake}
                className="rounded-lg bg-surface/70 px-3 py-2"
              >
                <span className="font-medium">
                  <InlineCode text={m.mistake} />
                </span>
                <span className="text-muted">
                  {" "}
                  Fix: <InlineCode text={m.fix} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

function CheatSheet({ lessons }: { lessons: StudyLesson[] }) {
  if (lessons.length === 0)
    return (
      <EmptyState
        title="No syntax references at this level"
        description="These lessons are concept-focused. Try the revision notes or the glossary."
      />
    );
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {lessons.map((l) => (
        <li
          key={l.id}
          className="study-card flex flex-col rounded-2xl border border-border bg-card p-4"
        >
          <h2 className="mb-1 text-sm font-semibold">
            <Link
              href={l.href}
              className="focus-ring rounded hover:text-primary"
            >
              {l.title}
            </Link>
          </h2>
          <p className="mb-3 text-xs text-muted">{l.summary}</p>
          <CodeBlock
            code={l.syntax!.code}
            lang={l.syntax!.language}
            className="mt-auto"
          />
        </li>
      ))}
    </ul>
  );
}

function Glossary({ terms }: { terms: ReturnType<typeof glossary> }) {
  if (terms.length === 0)
    return (
      <EmptyState
        title="No key terms at this level"
        description="Try another level or the revision notes."
      />
    );
  const letterOf = (t: string) =>
    /^[a-z]/i.test(t) ? t[0].toUpperCase() : "#";
  const groups = new Map<string, typeof terms>();
  for (const t of terms)
    groups.set(letterOf(t.term), [...(groups.get(letterOf(t.term)) ?? []), t]);
  const letters = [...groups.keys()];
  return (
    <div>
      <nav
        aria-label="Jump to letter"
        className="mb-8 flex flex-wrap gap-1.5 print:hidden"
      >
        {letters.map((L) => (
          <a
            key={L}
            href={`#letter-${L === "#" ? "num" : L}`}
            className="focus-ring grid size-8 place-items-center rounded-lg border border-border text-sm text-muted transition-colors hover:border-primary/50 hover:text-foreground"
          >
            {L}
          </a>
        ))}
      </nav>
      <div className="flex flex-col gap-10">
        {letters.map((L) => (
          <section
            key={L}
            id={`letter-${L === "#" ? "num" : L}`}
            aria-label={`Terms starting with ${L}`}
            className="scroll-mt-24"
          >
            <h2 className="mb-3 text-lg font-semibold text-primary">{L}</h2>
            <dl className="divide-y divide-border rounded-2xl border border-border bg-card">
              {groups.get(L)!.map((t) => (
                <div
                  key={t.term}
                  className="study-card grid gap-1 px-5 py-3.5 sm:grid-cols-[minmax(0,220px)_1fr] sm:gap-6"
                >
                  <dt className="font-medium">{t.term}</dt>
                  <dd className="text-sm text-muted">
                    <InlineCode text={t.definition} />{" "}
                    <Link
                      href={t.href}
                      className="whitespace-nowrap text-xs text-primary hover:underline print:hidden"
                    >
                      From: {t.lessonTitle}
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
