import Link from "next/link";
import { CheckCircle2, Clock, ListChecks, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { QuizRef } from "@/lib/catalog/queries";
import { cn } from "@/lib/utils";

export const QUIZ_KIND_LABEL: Record<string, string> = { topic: "Topic quiz", chapter: "Chapter test", final: "Final assessment", practice: "Practice quiz", interview: "Interview set" };

export function QuizCard({ quiz, passed, compact }: { quiz: QuizRef; passed?: boolean; compact?: boolean }) {
  const Icon = quiz.kind === "final" ? Trophy : ListChecks;
  return (
    <Link href={`/quizzes/${quiz.slug}`} className={cn("focus-ring group flex items-start gap-3 rounded-xl border border-border bg-card transition-colors hover:border-primary/50", compact ? "p-3" : "p-4")}>
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", quiz.kind === "final" ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary")}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium group-hover:text-primary">{quiz.title}</p>
          {passed && (
            <Badge variant="success">
              <CheckCircle2 className="size-3" aria-hidden /> Passed
            </Badge>
          )}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
          <span>{QUIZ_KIND_LABEL[quiz.kind] ?? quiz.kind}</span>
          <span>{quiz.questionCount} questions</span>
          {quiz.timeLimit ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" aria-hidden /> {Math.round(quiz.timeLimit / 60)} min
            </span>
          ) : (
            <span>Untimed</span>
          )}
          <span>+{quiz.xp} XP</span>
        </p>
      </div>
    </Link>
  );
}
