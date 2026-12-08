import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, CheckCircle2, ListChecks, RotateCcw, TrendingDown } from "lucide-react";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { RemoveBookmark } from "@/components/lesson/remove-bookmark";
import { EmptyState, PageShell, PageTitle } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { requireViewer } from "@/lib/auth/session";
import { getEnrolledCourses, getRecentAttempts } from "@/lib/dashboard/queries";
import { timeAgo } from "@/lib/format";
import { lessonLinks } from "@/lib/quiz/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My Learning", robots: { index: false } };

export default async function MyLearningPage() {
  const viewer = await requireViewer("/my-learning");
  const supabase = await createClient();
  const [courses, attempts, { data: marks }] = await Promise.all([
    getEnrolledCourses(viewer),
    getRecentAttempts(viewer, 50),
    supabase.from("bookmarks").select("entity_id, list, created_at").eq("user_id", viewer.id).eq("entity_type", "lesson").order("created_at", { ascending: false }),
  ]);
  const links = await lessonLinks([...new Set((marks ?? []).map((m) => m.entity_id))]);
  const lists = {
    bookmark: (marks ?? []).filter((m) => m.list === "bookmark" && links[m.entity_id]),
    revision: (marks ?? []).filter((m) => m.list === "revision" && links[m.entity_id]),
  };
  const active = courses.filter((c) => !c.completed);
  const done = courses.filter((c) => c.completed);

  return (
    <PageShell>
      <PageTitle title="My Learning" description="Your courses, saved lessons, revision list and every quiz you have taken." />

      <nav aria-label="Sections" className="mb-8 flex flex-wrap gap-2 text-sm">
        {[
          ["#courses", `Courses (${courses.length})`],
          ["#revision", `Revision list (${lists.revision.length})`],
          ["#bookmarks", `Bookmarks (${lists.bookmark.length})`],
          ["#history", `Quiz history (${attempts.length})`],
        ].map(([href, label]) => (
          <a key={href} href={href} className="focus-ring rounded-full border border-border px-3 py-1.5 text-muted hover:text-foreground">
            {label}
          </a>
        ))}
      </nav>

      <section id="courses" className="scroll-mt-24" aria-labelledby="courses-h">
        <h2 id="courses-h" className="mb-4 text-lg font-semibold">
          In progress
        </h2>
        {active.length === 0 ? (
          <EmptyState title={courses.length ? "Nothing in progress" : "You haven't started a course yet"} description="Open any lesson to enrol in its course. Progress is saved automatically." action={<Button asChild size="sm"><Link href="/courses">Explore courses</Link></Button>} />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {active.map((c) => (
              <li key={c.courseId} className="flex flex-col rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start gap-3">
                  <SubjectIcon icon={c.subjectIcon} accent={c.subjectAccent} size="sm" />
                  <div className="min-w-0">
                    <Link href={c.courseHref} className="font-medium hover:text-primary">
                      {c.courseTitle}
                    </Link>
                    <p className="text-xs text-muted">
                      {c.subjectName} · last opened {timeAgo(c.lastAccessed)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Progress value={(c.done / Math.max(1, c.total)) * 100} label={`${c.courseTitle} progress`} />
                  <span className="shrink-0 text-xs tabular-nums text-muted">
                    {c.done}/{c.total}
                  </span>
                </div>
                {c.next && (
                  <Button asChild size="sm" className="mt-4 self-start">
                    <Link href={c.next.href}>Continue: {c.next.title}</Link>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {done.length > 0 && (
          <>
            <h3 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-muted">Completed</h3>
            <ul className="flex flex-wrap gap-2">
              {done.map((c) => (
                <li key={c.courseId}>
                  <Link href={c.courseHref} className="focus-ring inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1.5 text-sm">
                    <CheckCircle2 className="size-4 text-success" aria-hidden /> {c.courseTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        {(["revision", "bookmark"] as const).map((list) => (
          <section key={list} id={list === "revision" ? "revision" : "bookmarks"} className="scroll-mt-24" aria-labelledby={`${list}-h`}>
            <h2 id={`${list}-h`} className="mb-1 flex items-center gap-2 text-lg font-semibold">
              {list === "revision" ? <RotateCcw className="size-4 text-warning" aria-hidden /> : <Bookmark className="size-4 text-primary" aria-hidden />}
              {list === "revision" ? "Revision list" : "Bookmarks"}
            </h2>
            <p className="mb-4 text-sm text-muted">{list === "revision" ? "Lessons you want to go over again before an interview or test." : "Lessons you saved for quick reference."}</p>
            {lists[list].length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted">Use the {list === "revision" ? "“Add to revision”" : "“Bookmark”"} button at the top of any lesson.</p>
            ) : (
              <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
                {lists[list].map((m) => (
                  <li key={m.entity_id} className="flex items-center gap-2 px-4 py-2.5">
                    <Link href={links[m.entity_id].href} className="min-w-0 flex-1 truncate text-sm hover:text-primary">
                      {links[m.entity_id].title}
                    </Link>
                    <span className="text-xs text-muted">{timeAgo(m.created_at)}</span>
                    <RemoveBookmark lessonId={m.entity_id} list={list} title={links[m.entity_id].title} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section id="history" className="mt-12 scroll-mt-24" aria-labelledby="history-h">
        <h2 id="history-h" className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <ListChecks className="size-4 text-primary" aria-hidden /> Quiz history
        </h2>
        {attempts.length === 0 ? (
          <EmptyState title="No quiz attempts yet" description="Every attempt is saved here with its score and a full answer review." action={<Button asChild size="sm" variant="secondary"><Link href="/quizzes">Browse quizzes</Link></Button>} />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Quiz</th>
                  <th scope="col" className="px-4 py-3 font-medium">Taken</th>
                  <th scope="col" className="px-4 py-3 font-medium">Score</th>
                  <th scope="col" className="px-4 py-3 font-medium">Result</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Review</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">{a.quiz.title}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{timeAgo(a.submittedAt)}</td>
                    <td className="px-4 py-3 font-medium tabular-nums">{Math.round(a.accuracy)}%</td>
                    <td className="px-4 py-3">
                      {a.passed ? (
                        <Badge variant="success">Passed</Badge>
                      ) : (
                        <Badge variant="warning">
                          <TrendingDown className="size-3" aria-hidden /> Retake
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/quizzes/attempt/${a.id}`} className="text-primary hover:underline">
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageShell>
  );
}
