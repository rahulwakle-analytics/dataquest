import type { Metadata } from "next";
import Link from "next/link";
import { History } from "lucide-react";
import { QuizBrowser, type QuizListItem } from "@/components/quiz/quiz-browser";
import { PageShell, PageTitle } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/lib/auth/session";
import { getPassedQuizIds } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Quizzes and assessments",
  description: "Topic quizzes, chapter tests and timed final assessments for every data analytics subject, with explanations for every answer.",
};

export default async function QuizzesPage() {
  const supabase = await createClient();
  const viewer = await getViewer();
  const [{ data }, passed] = await Promise.all([
    supabase
      .from("quizzes")
      .select("id, slug, title, kind, difficulty, time_limit_seconds, xp_reward, sort_order, subjects!inner(slug, name, sort_order, is_published), question_count")
      .eq("is_published", true)
      .eq("subjects.is_published", true)
      .order("sort_order"),
    getPassedQuizIds(viewer?.id ?? null),
  ]);
  const items: QuizListItem[] = (data ?? [])
    .map((q) => {
      const s = q.subjects as unknown as { slug: string; name: string; sort_order: number };
      return {
        id: q.id,
        slug: q.slug,
        title: q.title,
        kind: q.kind,
        difficulty: q.difficulty,
        timeLimit: q.time_limit_seconds,
        xp: q.xp_reward,
        subjectSlug: s.slug,
        subjectName: s.name,
        subjectOrder: s.sort_order,
        questionCount: q.question_count,
        passed: passed.has(q.id),
      };
    })
    .filter((q) => q.questionCount > 0)
    .sort((a, b) => a.subjectOrder - b.subjectOrder);

  return (
    <PageShell>
      <PageTitle
        eyebrow="Quizzes"
        title="Test what you know"
        description="Topic quizzes give instant feedback while you learn. Chapter tests and timed final assessments show what you have mastered. Every answer comes with an explanation."
        actions={
          viewer ? (
            <Button asChild variant="secondary">
              <Link href="/my-learning#history">
                <History aria-hidden /> Quiz history
              </Link>
            </Button>
          ) : undefined
        }
      />
      <QuizBrowser items={items} />
    </PageShell>
  );
}
