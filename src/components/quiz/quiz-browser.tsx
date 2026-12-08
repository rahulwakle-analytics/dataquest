"use client";

import Link from "next/link";
import { CheckCircle2, Clock, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { inputClass } from "@/components/forms/field";
import { EmptyState } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type QuizListItem = { id: string; slug: string; title: string; kind: string; difficulty: string; timeLimit: number | null; xp: number; subjectSlug: string; subjectName: string; subjectOrder: number; questionCount: number; passed: boolean };

const KINDS = [
  { id: "all", label: "All" },
  { id: "topic", label: "Topic quizzes" },
  { id: "chapter", label: "Chapter tests" },
  { id: "final", label: "Final assessments" },
];
const KIND_LABEL: Record<string, string> = { topic: "Topic quiz", chapter: "Chapter test", final: "Final assessment", practice: "Practice", interview: "Interview" };

export function QuizBrowser({ items }: { items: QuizListItem[] }) {
  const [kind, setKind] = useState("all");
  const [subject, setSubject] = useState("all");
  const [status, setStatus] = useState<"all" | "passed" | "todo">("all");
  const [query, setQuery] = useState("");
  const subjects = useMemo(() => [...new Map(items.map((i) => [i.subjectSlug, i.subjectName])).entries()], [items]);

  const visible = items.filter(
    (i) =>
      (kind === "all" || i.kind === kind) &&
      (subject === "all" || i.subjectSlug === subject) &&
      (status === "all" || (status === "passed" ? i.passed : !i.passed)) &&
      (!query.trim() || i.title.toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <label htmlFor="quiz-search" className="sr-only">
            Search quizzes
          </label>
          <input id="quiz-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search quizzes" className={cn(inputClass, "pl-9")} />
        </div>
        <label className="sr-only" htmlFor="quiz-subject">
          Subject
        </label>
        <select id="quiz-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={cn(inputClass, "lg:w-56")}>
          <option value="all">All subjects</option>
          {subjects.map(([slug, name]) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="quiz-status">
          Status
        </label>
        <select id="quiz-status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={cn(inputClass, "lg:w-40")}>
          <option value="all">Any status</option>
          <option value="todo">Not passed</option>
          <option value="passed">Passed</option>
        </select>
      </div>
      <div role="tablist" aria-label="Quiz type" className="mb-6 flex flex-wrap gap-1.5">
        {KINDS.map((k) => (
          <button key={k.id} role="tab" aria-selected={kind === k.id} onClick={() => setKind(k.id)} className={cn("focus-ring rounded-full border px-3 py-1.5 text-sm", kind === k.id ? "border-primary bg-primary/10" : "border-border text-muted hover:text-foreground")}>
            {k.label}
          </button>
        ))}
      </div>
      <p className="mb-3 text-sm text-muted" aria-live="polite">
        {visible.length} {visible.length === 1 ? "quiz" : "quizzes"}
      </p>
      {visible.length === 0 ? (
        <EmptyState title="No quizzes match these filters" description="Try another subject or quiz type." />
      ) : (
        <ul className="stagger grid gap-3 md:grid-cols-2">
          {visible.map((q) => (
            <li key={q.id}>
              <Link href={`/quizzes/${q.slug}`} className="focus-ring group flex h-full flex-col lift rounded-xl border border-border bg-card p-4 hover:border-primary/50">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <span>{q.subjectName}</span>
                  <span>·</span>
                  <span>{KIND_LABEL[q.kind]}</span>
                  {q.passed && (
                    <Badge variant="success" className="ml-auto">
                      <CheckCircle2 className="size-3" aria-hidden /> Passed
                    </Badge>
                  )}
                </div>
                <p className="mt-1.5 font-medium group-hover:text-primary">{q.title}</p>
                <p className="mt-auto flex flex-wrap gap-x-3 pt-2 text-xs text-muted">
                  <span>{q.questionCount} questions</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3" aria-hidden />
                    {q.timeLimit ? `${Math.round(q.timeLimit / 60)} min` : "Untimed"}
                  </span>
                  <span>+{q.xp} XP</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
