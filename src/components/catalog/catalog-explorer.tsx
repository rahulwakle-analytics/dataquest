"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { inputClass } from "@/components/forms/field";
import { EmptyState } from "@/components/page-shell";
import { Progress } from "@/components/ui/progress";
import type { SkillLevel } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

type Subject = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  lessonCount: number;
  courses: { id: string; slug: string; title: string; level: SkillLevel; lessonCount: number; minutes: number }[];
};

const LEVELS: { id: SkillLevel | "all"; label: string }[] = [
  { id: "all", label: "All levels" },
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

export function CatalogExplorer({ subjects, completedByCourse }: { subjects: Subject[]; completedByCourse: Record<string, number> }) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<SkillLevel | "all">("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects
      .map((s) => ({ ...s, courses: s.courses.filter((c) => level === "all" || c.level === level) }))
      .filter((s) => s.courses.length > 0 || (level === "all" && !s.courses.length))
      .filter((s) => !q || [s.name, s.tagline, s.description, ...s.courses.map((c) => c.title)].some((t) => t.toLowerCase().includes(q)));
  }, [subjects, query, level]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <label htmlFor="catalog-search" className="sr-only">
            Search courses
          </label>
          <input id="catalog-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search subjects and courses" className={cn(inputClass, "pl-9")} />
        </div>
        <div role="radiogroup" aria-label="Filter by level" className="flex flex-wrap gap-1.5">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              role="radio"
              aria-checked={level === l.id}
              onClick={() => setLevel(l.id)}
              className={cn("focus-ring rounded-full border px-3 py-1.5 text-sm transition-colors", level === l.id ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted hover:text-foreground")}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No courses match" description="Try a different search term or level." action={<button className="text-sm text-primary hover:underline" onClick={() => { setQuery(""); setLevel("all"); }}>Clear filters</button>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((s) => {
            const done = s.courses.reduce((n, c) => n + Math.min(completedByCourse[c.id] ?? 0, c.lessonCount), 0);
            const total = s.courses.reduce((n, c) => n + c.lessonCount, 0);
            return (
              <li key={s.slug}>
                <Link href={`/courses/${s.slug}`} className="focus-ring group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50">
                  <div className="flex items-start gap-4">
                    <SubjectIcon icon={s.icon} accent={s.accent} />
                    <div className="min-w-0">
                      <h2 className="font-semibold group-hover:text-primary">{s.name}</h2>
                      <p className="text-sm text-muted">{s.tagline}</p>
                    </div>
                  </div>
                  <ul className="mt-4 flex flex-1 flex-col gap-1.5 text-sm">
                    {s.courses.map((c) => (
                      <li key={c.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{c.title}</span>
                        <span className="shrink-0 text-xs text-muted">{c.lessonCount} lessons</span>
                      </li>
                    ))}
                  </ul>
                  {done > 0 ? (
                    <div className="mt-4">
                      <div className="mb-1.5 flex justify-between text-xs text-muted">
                        <span>Your progress</span>
                        <span>
                          {done}/{total} lessons
                        </span>
                      </div>
                      <Progress value={(done / total) * 100} label={`${s.name} progress`} />
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-muted">
                      {total} lessons · {s.courses.length} {s.courses.length === 1 ? "course" : "courses"}
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
