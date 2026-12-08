"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck, CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setBookmark, trackLessonVisit } from "@/lib/learning/actions";
import { cn } from "@/lib/utils";

/** Records the visit (enrolment + "continue learning") once the page is open. */
export function TrackVisit({ lessonId, enabled }: { lessonId: string; enabled: boolean }) {
  useEffect(() => {
    if (enabled) void trackLessonVisit(lessonId);
  }, [lessonId, enabled]);
  return null;
}

export function BookmarkButtons({ lessonId, initial, signedIn, loginHref }: { lessonId: string; initial: { bookmark: boolean; revision: boolean }; signedIn: boolean; loginHref: string }) {
  const [state, setState] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!signedIn)
    return (
      <Button asChild variant="secondary" size="sm">
        <Link href={loginHref}>
          <Bookmark aria-hidden /> Save
        </Link>
      </Button>
    );
  const toggle = (list: "bookmark" | "revision") =>
    start(async () => {
      const on = !state[list];
      setState((s) => ({ ...s, [list]: on }));
      const res = await setBookmark({ entityType: "lesson", entityId: lessonId, list, on });
      if (!res.ok) {
        setState((s) => ({ ...s, [list]: !on }));
        setError(res.error);
      } else setError(null);
    });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" aria-pressed={state.bookmark} onClick={() => toggle("bookmark")} disabled={pending}>
        {state.bookmark ? <BookmarkCheck className="text-primary" aria-hidden /> : <Bookmark aria-hidden />}
        {state.bookmark ? "Bookmarked" : "Bookmark"}
      </Button>
      <Button variant="secondary" size="sm" aria-pressed={state.revision} onClick={() => toggle("revision")} disabled={pending}>
        <RotateCcw className={cn(state.revision && "text-warning")} aria-hidden />
        {state.revision ? "In revision list" : "Add to revision"}
      </Button>
      {error && (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

export function CompletionPanel({ completed, quizHref, quizQuestions, signedIn, loginHref }: { completed: boolean; quizHref: string | null; quizQuestions: number; signedIn: boolean; loginHref: string }) {
  if (completed)
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-success/30 bg-success/10 p-5">
        <CheckCircle2 className="size-6 shrink-0 text-success" aria-hidden />
        <div>
          <p className="font-medium">Lesson completed</p>
          <p className="text-sm text-muted">You passed the topic quiz. Retake it any time to revise.</p>
        </div>
        {quizHref && (
          <Button asChild variant="secondary" size="sm" className="ml-auto">
            <Link href={quizHref}>Retake quiz</Link>
          </Button>
        )}
      </div>
    );
  if (!quizHref) return null;
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="font-medium">Check your understanding</p>
        <p className="text-sm text-muted">
          A {quizQuestions}-question topic quiz with instant feedback. Score 70% or more to complete this lesson{signedIn ? "" : " (sign in to save your result)"}.
        </p>
      </div>
      <Button asChild>
        <Link href={signedIn ? quizHref : loginHref}>{signedIn ? "Take the topic quiz" : "Sign in to take the quiz"}</Link>
      </Button>
    </div>
  );
}

export function PendingDot() {
  return <Loader2 className="size-4 animate-spin" aria-hidden />;
}
