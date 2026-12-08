import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronRight, Clock, Gauge, ListChecks, MessageSquareText, Target, Zap } from "lucide-react";
import { QUIZ_KIND_LABEL } from "@/components/catalog/quiz-card";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { PageShell } from "@/components/page-shell";
import { QuizLauncher } from "@/components/quiz/quiz-launcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/lib/auth/session";
import { getQuizBySlug, lessonLinks } from "@/lib/quiz/queries";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = await getQuizBySlug((await params).slug);
  if (!quiz) return {};
  return { title: quiz.title, description: quiz.description };
}

export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const quiz = await getQuizBySlug(slug);
  if (!quiz) notFound();
  const viewer = await getViewer();
  const supabase = await createClient();
  const { data: attempts } = viewer
    ? await supabase.from("quiz_attempts").select("id, started_at, submitted_at, accuracy, passed, deadline_at").eq("quiz_id", quiz.id).eq("user_id", viewer.id).order("started_at", { ascending: false }).limit(20)
    : { data: [] };
  const submitted = (attempts ?? []).filter((a) => a.submitted_at);
  const unfinished = (attempts ?? []).some((a) => !a.submitted_at && (!a.deadline_at || new Date(a.deadline_at) > new Date()));
  const best = submitted.reduce((m, a) => Math.max(m, Number(a.accuracy ?? 0)), 0);
  const lesson = quiz.lesson_id ? (await lessonLinks([quiz.lesson_id]))[quiz.lesson_id] : null;
  const exitHref = lesson?.href ?? `/courses/${quiz.subject.slug}`;

  const facts = [
    { icon: ListChecks, label: "Questions", value: String(quiz.questionCount) },
    { icon: Clock, label: "Time limit", value: quiz.time_limit_seconds ? `${Math.round(quiz.time_limit_seconds / 60)} minutes` : "Untimed" },
    { icon: Target, label: "Pass mark", value: `${quiz.pass_percent}%` },
    { icon: MessageSquareText, label: "Feedback", value: quiz.feedback_mode === "instant" ? "After each answer" : "When you submit" },
    { icon: Zap, label: "Reward", value: `+${quiz.xp_reward} XP on first pass` },
    { icon: Gauge, label: "Difficulty", value: quiz.difficulty[0].toUpperCase() + quiz.difficulty.slice(1) },
  ];

  return (
    <PageShell width="narrow">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/quizzes" className="hover:text-foreground">
          Quizzes
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <Link href={`/courses/${quiz.subject.slug}`} className="hover:text-foreground">
          {quiz.subject.name}
        </Link>
      </nav>
      <div className="flex items-start gap-4">
        <SubjectIcon icon={quiz.subject.icon} accent={quiz.subject.accent} />
        <div>
          <Badge variant={quiz.kind === "final" ? "warning" : "primary"}>{QUIZ_KIND_LABEL[quiz.kind]}</Badge>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{quiz.title}</h1>
          <p className="mt-2 text-muted">{quiz.description}</p>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {facts.map((f) => (
          <div key={f.label} className="rounded-xl border border-border bg-card p-4">
            <dt className="flex items-center gap-1.5 text-xs text-muted">
              <f.icon className="size-3.5" aria-hidden /> {f.label}
            </dt>
            <dd className="mt-1 font-medium">{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 rounded-2xl border border-border bg-surface/50 p-5 text-sm text-muted">
        <p className="font-medium text-foreground">{quiz.time_limit_seconds ? "Timed assessment" : quiz.feedback_mode === "instant" ? "Practice mode" : "Test mode"}</p>
        <p className="mt-1">
          {quiz.time_limit_seconds
            ? "The timer starts when you begin and keeps running if you leave. When time is up, your saved answers are submitted automatically."
            : quiz.feedback_mode === "instant"
              ? "You will see whether each answer is right, with an explanation, before moving on. Answers lock once checked."
              : "Move freely between questions and change your answers. Your answers are saved as you go, and you will see every explanation after you submit."}{" "}
          Answers are checked on our server, and retakes are always allowed. XP is awarded once, the first time you pass.
        </p>
      </div>

      <div className="mt-8">
        {viewer ? (
          quiz.questionCount > 0 ? (
            <QuizLauncher quizId={quiz.id} exitHref={exitHref} hasUnfinished={unfinished} hasAttempts={submitted.length > 0} />
          ) : (
            <p className="text-sm text-muted">This quiz has no published questions yet.</p>
          )
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href={`/login?next=${encodeURIComponent(`/quizzes/${slug}`)}`}>Sign in to take this quiz</Link>
            </Button>
            <span className="text-sm text-muted">Free account. Your attempts and scores are saved.</span>
          </div>
        )}
        {lesson && (
          <p className="mt-4 text-sm text-muted">
            Need a refresher first?{" "}
            <Link href={lesson.href} className="text-primary hover:underline">
              Read the lesson: {lesson.title}
            </Link>
          </p>
        )}
      </div>

      {submitted.length > 0 && (
        <section className="mt-12" aria-labelledby="history-h">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="history-h" className="text-lg font-semibold">
              Your attempts
            </h2>
            <span className="text-sm text-muted">Best score {Math.round(best)}%</span>
          </div>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {submitted.map((a) => (
              <li key={a.id}>
                <Link href={`/quizzes/attempt/${a.id}`} className="focus-ring flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface/60">
                  {a.passed ? <CheckCircle2 className="size-4 text-success" aria-label="Passed" /> : <span className="size-4 rounded-full border-2 border-danger/60" aria-label="Not passed" />}
                  <span className="flex-1">{new Date(a.submitted_at!).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                  <span className="font-medium tabular-nums">{Math.round(Number(a.accuracy))}%</span>
                  <ChevronRight className="size-4 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}
