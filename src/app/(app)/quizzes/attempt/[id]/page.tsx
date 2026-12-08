import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, BookOpen, Check, CheckCircle2, ChevronRight, RotateCcw, X, XCircle, Zap } from "lucide-react";
import { CodeBlock } from "@/components/learn/code-block";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { QUESTION_TYPE_LABEL } from "@/lib/content/schema";
import { requireViewer } from "@/lib/auth/session";
import { lessonLinks } from "@/lib/quiz/queries";
import type { AttemptResult } from "@/lib/quiz/types";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Quiz results", robots: { index: false } };

export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer(`/quizzes/attempt/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_attempt_result", { p_attempt_id: id });
  if (error || !data) notFound();
  const r = data as unknown as AttemptResult;

  // XP and badges earned by this submission, read from the ledger rather than trusted from the client.
  const windowEnd = new Date(new Date(r.submitted_at).getTime() + 5000).toISOString();
  const [{ data: xpRows }, { data: badgeRows }, { data: quizRow }] = await Promise.all([
    supabase.from("xp_events").select("amount, source_type").eq("user_id", viewer.id).gte("created_at", r.submitted_at.slice(0, 19)).lte("created_at", windowEnd),
    supabase.from("user_achievements").select("achievements(name, description)").eq("user_id", viewer.id).gte("earned_at", r.submitted_at.slice(0, 19)).lte("earned_at", windowEnd),
    supabase.from("quizzes").select("lesson_id, subjects(slug, name)").eq("id", r.quiz.id).single(),
  ]);
  const xp = (xpRows ?? []).reduce((n, e) => n + e.amount, 0);
  const badges = (badgeRows ?? []).map((b) => b.achievements as unknown as { name: string; description: string });
  const subject = quizRow?.subjects as unknown as { slug: string; name: string } | undefined;

  const weak = r.topics.filter((t) => t.accuracy < 70);
  const links = await lessonLinks([...new Set([...weak.map((t) => t.lesson_id), quizRow?.lesson_id].filter((x): x is string => Boolean(x)))]);
  const lessonLink = quizRow?.lesson_id ? links[quizRow.lesson_id] : null;
  const pct = Math.round(Number(r.accuracy));
  const correct = r.feedback.filter((f) => f.is_correct).length;
  const byId = new Map(r.questions.map((q) => [q.id, q]));

  return (
    <PageShell width="narrow">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/quizzes" className="hover:text-foreground">
          Quizzes
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <Link href={`/quizzes/${r.quiz.slug}`} className="hover:text-foreground">
          {r.quiz.title}
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <span>Results</span>
      </nav>

      <section className={cn("rounded-2xl border p-6 sm:p-8", r.passed ? "border-success/30 bg-success/5" : "border-border bg-card")} aria-labelledby="result-h">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative grid size-28 shrink-0 place-items-center">
            <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgb(var(--surface))" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke={r.passed ? "rgb(var(--success))" : "rgb(var(--warning))"} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(pct / 100) * 97.4} 97.4`} />
            </svg>
            <span className="text-3xl font-semibold tabular-nums">{pct}%</span>
          </div>
          <div className="flex-1">
            <h1 id="result-h" className="text-2xl font-semibold tracking-tight">
              {r.passed ? "Passed" : "Not passed yet"}
            </h1>
            <p className="mt-1 text-muted">
              {correct} of {r.questions.length} correct · score {r.score}/{r.max_score} · pass mark {r.quiz.pass_percent}%
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {xp > 0 && (
                <Badge variant="primary">
                  <Zap className="size-3" aria-hidden /> +{xp} XP
                </Badge>
              )}
              {badges.map((b) => (
                <Badge key={b.name} variant="warning" title={b.description}>
                  <Award className="size-3" aria-hidden /> {b.name}
                </Badge>
              ))}
              {r.passed && xp === 0 && <span className="text-xs text-muted">XP for this quiz was already earned on an earlier pass.</span>}
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild>
            <Link href={`/quizzes/${r.quiz.slug}`}>
              <RotateCcw aria-hidden /> Retake
            </Link>
          </Button>
          {lessonLink && (
            <Button asChild variant="secondary">
              <Link href={lessonLink.href}>
                <BookOpen aria-hidden /> Back to the lesson
              </Link>
            </Button>
          )}
          {subject && (
            <Button asChild variant="ghost">
              <Link href={`/courses/${subject.slug}`}>{subject.name} overview</Link>
            </Button>
          )}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="topics-h">
        <h2 id="topics-h" className="mb-4 text-lg font-semibold">
          Performance by topic
        </h2>
        <ul className="flex flex-col gap-3">
          {r.topics.map((t) => (
            <li key={t.topic} className="rounded-xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <span className="font-medium">{t.topic}</span>
                <span className="tabular-nums text-muted">
                  {t.correct}/{t.total} · {Math.round(t.accuracy)}%
                </span>
              </div>
              <Progress value={t.accuracy} label={`${t.topic} accuracy`} />
              {t.accuracy < 70 && (
                <p className="mt-2 text-sm text-warning">
                  Needs revision.{" "}
                  {t.lesson_id && links[t.lesson_id] && (
                    <Link href={links[t.lesson_id].href} className="text-primary hover:underline">
                      Review {links[t.lesson_id].title}
                    </Link>
                  )}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="review-h">
        <h2 id="review-h" className="mb-4 text-lg font-semibold">
          Review answers
        </h2>
        <ol className="flex flex-col gap-4">
          {r.feedback.map((f, i) => {
            const q = byId.get(f.question_id)!;
            return (
              <li key={f.question_id} className="rounded-2xl border border-border bg-card p-5">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className="font-medium">Question {i + 1}</span>
                  <span>·</span>
                  <span>{QUESTION_TYPE_LABEL[q.type]}</span>
                  <span className="ml-auto">
                    {f.is_correct ? (
                      <span className="inline-flex items-center gap-1 font-medium text-success">
                        <CheckCircle2 className="size-4" aria-hidden /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-danger">
                        <XCircle className="size-4" aria-hidden /> {f.selected_option_ids.length ? "Incorrect" : "Not answered"}
                      </span>
                    )}
                  </span>
                </div>
                {q.context && <p className="mb-3 text-sm text-muted">{q.context}</p>}
                <p className="font-medium">{q.prompt}</p>
                {q.code && <CodeBlock code={q.code} lang={q.code_language ?? "text"} className="mt-3" />}
                <ul className="mt-3 flex flex-col gap-1.5">
                  {q.options.map((o) => {
                    const right = f.correct_option_ids.includes(o.id);
                    const picked = f.selected_option_ids.includes(o.id);
                    return (
                      <li key={o.id} className={cn("flex items-start gap-2 rounded-lg px-3 py-2 text-sm", right ? "bg-success/10" : picked ? "bg-danger/10" : "")}>
                        {right ? <Check className="mt-0.5 size-4 shrink-0 text-success" aria-label="Correct answer" /> : picked ? <X className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Your answer" /> : <span className="size-4 shrink-0" />}
                        <span>
                          {o.label}
                          {picked && <span className="ml-1.5 text-xs text-muted">(your answer)</span>}
                          {f.rationales?.[o.id] && <span className="mt-0.5 block text-xs text-muted">{f.rationales[o.id]}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 border-t border-border pt-3 text-sm leading-6 text-muted">
                  <span className="font-medium text-foreground">Explanation: </span>
                  {f.explanation}
                </p>
              </li>
            );
          })}
        </ol>
      </section>
    </PageShell>
  );
}
