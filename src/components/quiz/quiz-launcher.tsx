"use client";

import { AlertCircle, Loader2, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { startAttempt } from "@/lib/quiz/actions";
import type { AttemptSession } from "@/lib/quiz/types";
import { QuizPlayer } from "./quiz-player";

export function QuizLauncher({ quizId, exitHref, hasUnfinished, hasAttempts }: { quizId: string; exitHref: string; hasUnfinished: boolean; hasAttempts: boolean }) {
  const [session, setSession] = useState<AttemptSession | null>(null);
  const [pending, setPending] = useState<"start" | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const begin = async (forceNew: boolean) => {
    setPending(forceNew ? "new" : "start");
    setError(null);
    const res = await startAttempt(quizId, forceNew);
    setPending(null);
    if (!res.ok || !res.data) return setError(res.ok ? "Could not start the quiz." : res.error);
    setSession(res.data);
    window.scrollTo({ top: 0 });
  };

  if (session)
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
        <QuizPlayer session={session} exitHref={exitHref} />
      </div>
    );

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          <AlertCircle className="size-4" aria-hidden /> {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button size="lg" onClick={() => void begin(false)} disabled={pending !== null}>
          {pending === "start" ? <Loader2 className="animate-spin" aria-hidden /> : <Play aria-hidden />}
          {hasUnfinished ? "Resume attempt" : hasAttempts ? "Retake quiz" : "Start quiz"}
        </Button>
        {hasUnfinished && (
          <Button size="lg" variant="secondary" onClick={() => void begin(true)} disabled={pending !== null}>
            {pending === "new" ? <Loader2 className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />} Start over
          </Button>
        )}
      </div>
    </div>
  );
}
