import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookText, Code2, ListChecks, Printer } from "lucide-react";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { EmptyState, PageShell, PageTitle } from "@/components/page-shell";
import { LEVEL_LABEL, LEVELS, listSubjects } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  title: "Study material",
  description:
    "Revision notes, cheat sheets and a glossary for every data analytics subject, compiled from the lessons and ready to print.",
};

const FORMATS = [
  {
    icon: BookText,
    title: "Revision notes",
    body: "The key points and common mistakes from every lesson, in course order.",
  },
  {
    icon: Code2,
    title: "Cheat sheets",
    body: "Every syntax pattern and formula on one page, for quick lookup while you work.",
  },
  {
    icon: ListChecks,
    title: "Glossary",
    body: "Every key term from A to Z, each linked back to the lesson that explains it.",
  },
  {
    icon: Printer,
    title: "Print or save as PDF",
    body: "Each guide prints cleanly on white paper, so you can keep a copy offline.",
  },
];

export default async function StudyPage() {
  const subjects = (await listSubjects()).filter((s) => s.lessonCount > 0);

  return (
    <PageShell>
      <PageTitle
        eyebrow="Study material"
        title="Revise faster with notes built from every lesson"
        description="Pick a subject for its revision notes, cheat sheet and glossary. Everything comes straight from the published lessons, so it stays in step with the course."
      />

      <ul className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FORMATS.map((f) => (
          <li
            key={f.title}
            className="rounded-xl border border-border bg-surface/50 p-4"
          >
            <f.icon className="size-4 text-primary" aria-hidden />
            <p className="mt-2 text-sm font-medium">{f.title}</p>
            <p className="mt-1 text-sm text-muted">{f.body}</p>
          </li>
        ))}
      </ul>

      {subjects.length === 0 ? (
        <EmptyState
          title="No study material yet"
          description="Study notes appear here as soon as lessons are published."
        />
      ) : (
        <ul className="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((s) => {
            const levels = LEVELS.filter((l) =>
              s.courses.some((c) => c.level === l && c.lessonCount > 0),
            );
            return (
              <li key={s.slug}>
                <Link
                  href={`/study/${s.slug}`}
                  className="focus-ring group lift flex h-full flex-col rounded-2xl border border-border bg-card p-5 hover:border-primary/50"
                >
                  <div className="flex items-start gap-4">
                    <SubjectIcon icon={s.icon} accent={s.accent} />
                    <div className="min-w-0">
                      <h2 className="font-semibold group-hover:text-primary">
                        {s.name}
                      </h2>
                      <p className="text-sm text-muted">{s.tagline}</p>
                    </div>
                  </div>
                  <p className="mt-4 flex-1 text-sm text-muted">
                    Notes from {s.lessonCount} lessons ·{" "}
                    {levels.map((l) => LEVEL_LABEL[l]).join(", ")}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Open study notes{" "}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
