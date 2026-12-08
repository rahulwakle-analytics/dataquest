"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Flag, Loader2, RefreshCw, X, XCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CodeBlock } from "@/components/learn/code-block";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QUESTION_TYPE_LABEL } from "@/lib/content/schema";
import { saveAnswer, submitAttempt } from "@/lib/quiz/actions";
import { isFeedback, type AttemptSession, type QuestionFeedback } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";

type SaveStatus = "idle" | "saving" | "saved" | "error";
const LETTERS = "ABCDEF";

function formatClock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export function QuizPlayer({ session, exitHref }: { session: AttemptSession; exitHref: string }) {
  const router = useRouter();
  const { quiz, questions, attempt_id: attemptId } = session;
  const instant = quiz.feedback_mode === "instant";

  const [index, setIndex] = useState(() => {
    // Resume at the first unanswered question.
    const answered = new Set(session.answers.map((a) => a.question_id));
    const i = questions.findIndex((q) => !answered.has(q.id));
    return i < 0 ? 0 : i;
  });
  const [selected, setSelected] = useState<Record<string, string[]>>(() => Object.fromEntries(session.answers.map((a) => [a.question_id, a.selected_option_ids])));
  const [feedback, setFeedback] = useState<Record<string, QuestionFeedback>>(() => Object.fromEntries(session.answers.filter(isFeedback).map((a) => [a.question_id, a])));
  const [status, setStatus] = useState<Record<string, SaveStatus>>(() => Object.fromEntries(session.answers.map((a) => [a.question_id, "saved" as SaveStatus])));
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resumed = session.answers.length > 0;
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Timer, corrected for the difference between the server clock and this device's clock.
  const offset = useMemo(() => new Date(session.server_now).getTime() - Date.now(), [session.server_now]);
  const deadline = session.deadline_at ? new Date(session.deadline_at).getTime() : null;
  const [now, setNow] = useState(() => Date.now() + offset);
  useEffect(() => {
    if (!deadline) return;
    const t = setInterval(() => setNow(Date.now() + offset), 500);
    return () => clearInterval(t);
  }, [deadline, offset]);
  const remaining = deadline ? deadline - now : null;

  const q = questions[index];
  const multi = q.type === "multiple";
  const current = selected[q.id] ?? [];
  const fb = feedback[q.id];
  const answeredCount = questions.filter((x) => (selected[x.id] ?? []).length > 0).length;
  const correctSoFar = Object.values(feedback).filter((f) => f.is_correct).length;

  const persist = useCallback(
    async (questionId: string, optionIds: string[]) => {
      setStatus((s) => ({ ...s, [questionId]: "saving" }));
      const res = await saveAnswer({ attemptId, questionId, optionIds });
      if (!res.ok) {
        setStatus((s) => ({ ...s, [questionId]: "error" }));
        setError(res.error);
        return null;
      }
      setStatus((s) => ({ ...s, [questionId]: "saved" }));
      setError(null);
      return res.data ?? null;
    },
    [attemptId],
  );

  const choose = useCallback(
    (optionId: string) => {
      if (fb || submitting) return;
      setSelected((prev) => {
        const cur = prev[q.id] ?? [];
        const next = multi ? (cur.includes(optionId) ? cur.filter((o) => o !== optionId) : [...cur, optionId]) : [optionId];
        if (!instant) {
          // End-of-quiz mode: save as the learner goes, so a refresh or dropped connection loses nothing.
          clearTimeout(saveTimers.current[q.id]);
          saveTimers.current[q.id] = setTimeout(() => void persist(q.id, next), multi ? 600 : 0);
        }
        return { ...prev, [q.id]: next };
      });
    },
    [fb, submitting, q.id, multi, instant, persist],
  );

  const check = useCallback(async () => {
    if (!current.length || fb) return;
    setChecking(true);
    const res = await persist(q.id, current);
    setChecking(false);
    if (res && "is_correct" in res) setFeedback((f) => ({ ...f, [q.id]: res }));
  }, [current, fb, persist, q.id]);

  const submit = useCallback(async () => {
    setConfirmOpen(false);
    setSubmitting(true);
    setError(null);
    // Flush any answer that has not been saved yet (pending debounce or an earlier network error).
    Object.values(saveTimers.current).forEach(clearTimeout);
    const unsaved = questions.filter((x) => (selected[x.id] ?? []).length > 0 && status[x.id] !== "saved");
    for (const x of unsaved) {
      if (!(await persist(x.id, selected[x.id]))) {
        setSubmitting(false);
        setError("Some answers could not be saved. Check your connection and try again.");
        return;
      }
    }
    const res = await submitAttempt(attemptId);
    if (!res.ok) {
      setSubmitting(false);
      setError(res.error);
      return;
    }
    router.push(`/quizzes/attempt/${attemptId}`);
  }, [questions, selected, status, persist, attemptId, router]);

  // Time up: submit whatever has been answered.
  const autoSubmitted = useRef(false);
  useEffect(() => {
    if (remaining !== null && remaining <= 0 && !autoSubmitted.current && !submitting) {
      autoSubmitted.current = true;
      void submit();
    }
  }, [remaining, submit, submitting]);

  const go = useCallback((i: number) => setIndex(Math.max(0, Math.min(questions.length - 1, i))), [questions.length]);
  const isLast = index === questions.length - 1;
  const allChecked = instant && questions.every((x) => feedback[x.id]);

  // Keyboard: 1-6 or A-F choose, arrows move (end mode), Enter checks / advances.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirmOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA") return;
      const n = /^[1-6]$/.test(e.key) ? Number(e.key) - 1 : /^[a-f]$/i.test(e.key) ? LETTERS.indexOf(e.key.toUpperCase()) : -1;
      if (n >= 0 && q.options[n]) {
        e.preventDefault();
        choose(q.options[n].id);
      } else if (e.key === "ArrowRight" && (!instant || fb)) go(index + 1);
      else if (e.key === "ArrowLeft" && !instant) go(index - 1);
      else if (e.key === "Enter" && instant) {
        e.preventDefault();
        if (!fb) void check();
        else if (!isLast) go(index + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, choose, go, index, instant, fb, check, isLast, confirmOpen]);

  const lowTime = remaining !== null && remaining < 60_000;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-4 py-6 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" aria-label="Leave quiz (your answers are saved)">
          <Link href={exitHref}>
            <X />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{quiz.title}</p>
          <p className="text-xs text-muted">
            Question {index + 1} of {questions.length}
            {instant ? ` · ${correctSoFar} correct so far` : ` · ${answeredCount} answered`}
          </p>
        </div>
        {remaining !== null && (
          <div role="timer" aria-live={lowTime ? "assertive" : "off"} aria-label={`Time remaining ${formatClock(remaining)}`} className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-sm tabular-nums", lowTime ? "border-danger/40 bg-danger/10 text-danger" : "border-border")}>
            <Clock className="size-4" aria-hidden />
            {formatClock(remaining)}
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="mb-8 flex gap-1" aria-hidden>
        {questions.map((x, i) => {
          const f = feedback[x.id];
          const answered = (selected[x.id] ?? []).length > 0;
          return (
            <span
              key={x.id}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                f ? (f.is_correct ? "bg-success" : "bg-danger") : answered ? "bg-primary" : i === index ? "bg-primary/40" : "bg-surface",
              )}
            />
          );
        })}
      </div>

      {resumed && index === 0 && answeredCount > 0 && !fb && (
        <p className="mb-4 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm">We restored your unfinished attempt. Your saved answers are kept.</p>
      )}

      {/* Question */}
      <section aria-labelledby="question-prompt" className="animate-fade-up" key={q.id}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="primary">{QUESTION_TYPE_LABEL[q.type]}</Badge>
          <Badge>{q.topic}</Badge>
        </div>
        {q.context && <p className="mb-4 rounded-xl border border-border bg-surface/60 p-4 text-sm leading-6 text-muted">{q.context}</p>}
        <h1 id="question-prompt" className="text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
          {q.prompt}
        </h1>
        {q.code && <CodeBlock code={q.code} lang={q.code_language ?? "text"} className="mt-4" />}
        {multi && <p className="mt-2 text-sm text-muted">Select every correct answer.</p>}

        <div role={multi ? "group" : "radiogroup"} aria-labelledby="question-prompt" className="mt-6 flex flex-col gap-2.5">
          {q.options.map((o, i) => {
            const isSel = current.includes(o.id);
            const isRight = fb?.correct_option_ids.includes(o.id);
            const isWrongPick = fb && isSel && !isRight;
            const rationale = fb?.rationales?.[o.id];
            return (
              <button
                key={o.id}
                role={multi ? "checkbox" : "radio"}
                aria-checked={isSel}
                disabled={Boolean(fb) || submitting}
                onClick={() => choose(o.id)}
                className={cn(
                  "focus-ring group flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-[color,background-color,border-color,opacity,transform] duration-150 enabled:active:scale-[0.99] disabled:cursor-default",
                  !fb && (isSel ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/50 hover:bg-surface"),
                  fb && isRight && "border-success/50 bg-success/10",
                  isWrongPick && "border-danger/50 bg-danger/10",
                  fb && !isRight && !isWrongPick && "border-border bg-card opacity-70",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-md border text-xs font-semibold",
                    multi ? "rounded-md" : "rounded-full",
                    !fb && (isSel ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted"),
                    fb && isRight && "border-success bg-success text-white",
                    isWrongPick && "border-danger bg-danger text-white",
                    fb && !isRight && !isWrongPick && "border-border text-muted",
                  )}
                  aria-hidden
                >
                  {fb && isRight ? <Check className="size-4" /> : isWrongPick ? <X className="size-4" /> : LETTERS[i]}
                </span>
                <span className="flex-1">
                  <span className="block leading-6">{o.label}</span>
                  {rationale && <span className="mt-1 block text-sm text-muted">{rationale}</span>}
                </span>
                {fb && isRight && <span className="sr-only">Correct answer</span>}
                {isWrongPick && <span className="sr-only">Your answer, incorrect</span>}
              </button>
            );
          })}
        </div>

        {fb && (
          <div role="status" className={cn("mt-6 rounded-xl border p-4", fb.is_correct ? "border-success/30 bg-success/5" : "border-danger/30 bg-danger/5")}>
            <p className={cn("flex items-center gap-2 font-medium", fb.is_correct ? "text-success" : "text-danger")}>
              {fb.is_correct ? <CheckCircle2 className="size-5" aria-hidden /> : <XCircle className="size-5" aria-hidden />}
              {fb.is_correct ? "Correct" : "Not quite"}
            </p>
            <p className="mt-2 text-sm leading-6">{fb.explanation}</p>
          </div>
        )}
      </section>

      {error && (
        <div role="alert" className="mt-6 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          <span className="flex-1">{error}</span>
          {status[q.id] === "error" && (
            <button className="inline-flex items-center gap-1 font-medium underline" onClick={() => void persist(q.id, current)}>
              <RefreshCw className="size-3.5" aria-hidden /> Retry
            </button>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="mt-8 flex items-center gap-3 border-t border-border pt-6">
        {!instant && (
          <Button variant="secondary" onClick={() => go(index - 1)} disabled={index === 0 || submitting}>
            <ArrowLeft aria-hidden /> Previous
          </Button>
        )}
        <span className="flex-1 text-xs text-muted" aria-live="polite">
          {!instant && status[q.id] === "saving" && "Saving…"}
          {!instant && status[q.id] === "saved" && "Answer saved"}
        </span>
        {instant ? (
          !fb ? (
            <Button onClick={() => void check()} disabled={!current.length || checking}>
              {checking && <Loader2 className="animate-spin" aria-hidden />} Check answer
            </Button>
          ) : !isLast ? (
            <Button onClick={() => go(index + 1)}>
              Next question <ArrowRight aria-hidden />
            </Button>
          ) : (
            <Button onClick={() => void submit()} disabled={submitting || !allChecked}>
              {submitting && <Loader2 className="animate-spin" aria-hidden />} See results
            </Button>
          )
        ) : isLast ? (
          <Button onClick={() => (answeredCount < questions.length ? setConfirmOpen(true) : void submit())} disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : <Flag aria-hidden />} Submit quiz
          </Button>
        ) : (
          <Button onClick={() => go(index + 1)} disabled={submitting}>
            Next <ArrowRight aria-hidden />
          </Button>
        )}
      </div>

      {/* Question palette (end-of-quiz mode) */}
      {!instant && (
        <nav aria-label="Jump to question" className="mt-6">
          <ul className="flex flex-wrap gap-1.5">
            {questions.map((x, i) => {
              const answered = (selected[x.id] ?? []).length > 0;
              return (
                <li key={x.id}>
                  <button
                    onClick={() => go(i)}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={`Question ${i + 1}${answered ? ", answered" : ", not answered"}`}
                    className={cn("focus-ring size-9 rounded-lg border text-sm tabular-nums", i === index ? "border-primary text-foreground" : answered ? "border-primary/30 bg-primary/10 text-foreground" : "border-border text-muted hover:text-foreground")}
                  >
                    {i + 1}
                  </button>
                </li>
              );
            })}
          </ul>
          <Button variant="ghost" size="sm" className="mt-3" onClick={() => (answeredCount < questions.length ? setConfirmOpen(true) : void submit())} disabled={submitting}>
            <Flag aria-hidden /> Submit now
          </Button>
        </nav>
      )}

      <p className="mt-6 hidden text-xs text-muted sm:block">Keyboard: press 1–{q.options.length} or A–{LETTERS[q.options.length - 1]} to choose{instant ? ", Enter to check and continue" : ", arrow keys to move between questions"}.</p>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <button className="absolute inset-0 bg-background/70 backdrop-blur-sm" aria-label="Cancel" onClick={() => setConfirmOpen(false)} />
          <div className="relative w-full max-w-sm animate-fade-up rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 id="confirm-title" className="text-lg font-semibold">
              Submit with unanswered questions?
            </h2>
            <p className="mt-2 text-sm text-muted">
              You have answered {answeredCount} of {questions.length}. Unanswered questions are marked incorrect.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setConfirmOpen(false)} autoFocus>
                Keep going
              </Button>
              <Button onClick={() => void submit()}>Submit anyway</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
