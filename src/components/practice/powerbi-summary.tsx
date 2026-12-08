"use client";

import { Zap } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { challengeId } from "@/content/powerbi-practice";
import { isSolved, useProgress } from "@/lib/progress";

export function PowerBiSummary({ exercises }: { exercises: { slug: string; xp: number }[] }) {
  const progress = useProgress();
  const solved = exercises.filter((e) => isSolved(progress, challengeId(e.slug), 0));
  const earned = solved.reduce((n, e) => n + e.xp, 0);
  const total = exercises.reduce((n, e) => n + e.xp, 0);
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium">
          {solved.length} of {exercises.length} exercises solved
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted">
          <Zap className="size-4 text-primary" aria-hidden="true" /> {earned} of {total} XP
        </span>
      </div>
      <Progress value={(solved.length / exercises.length) * 100} label="Power BI exercises solved" />
      <p className="mt-3 text-xs text-muted">XP is counted once per exercise, only when you pick the right answer. Signed in, solves are saved to your account and count towards your XP.</p>
    </div>
  );
}
