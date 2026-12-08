import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, Award, Megaphone, BookOpen, CheckCircle2, Flame, ListChecks, PlayCircle, Sparkles, Target, TrendingDown, Zap } from "lucide-react";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { Panel, Ring, StatCard } from "@/components/dashboard/widgets";
import { EmptyState, PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { requireViewer } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getEnrolledCourses, getRecentActivity, getRecentAttempts, getStarterLesson, getStats, getWeakTopics } from "@/lib/dashboard/queries";
import { timeAgo } from "@/lib/format";
import { levelForXp, levelTitle } from "@/lib/gamification/levels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Home", robots: { index: false } };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function weekDates(tz: string): string[] {
  const fmt = (d: Date) => {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(d);
    } catch {
      return d.toISOString().slice(0, 10);
    }
  };
  const today = new Date(fmt(new Date()) + "T12:00:00Z");
  const monday = new Date(today);
  monday.setUTCDate(today.getUTCDate() - ((today.getUTCDay() + 6) % 7));
  return DAYS.map((_, i) => {
    const d = new Date(monday);
    d.setUTCDate(monday.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

export default async function HomePage() {
  const viewer = await requireViewer("/home");
  const p = viewer.profile;
  const [stats, courses, weak, attempts, activity] = await Promise.all([getStats(), getEnrolledCourses(viewer), getWeakTopics(), getRecentAttempts(viewer), getRecentActivity(viewer)]);
  const starter = courses.length ? null : await getStarterLesson();
  // Staff can read drafts through RLS, so filter explicitly to what learners should see.
  const now = new Date().toISOString();
  const { data: announcements } = await (await createClient())
    .from("announcements")
    .select("id, title, body, href")
    .eq("is_published", true)
    .lte("starts_at", now)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .order("created_at", { ascending: false })
    .limit(2);
  const lvl = levelForXp(p.xp);
  const inProgress = courses.filter((c) => !c.completed);
  const resume = inProgress[0] ?? null;
  const week = weekDates(p.timezone);
  const active = new Set(stats.active_days);
  const firstName = p.display_name.split(" ")[0];
  const isNew = p.xp === 0 && courses.length === 0;

  return (
    <PageShell width="wide">
      {announcements?.map((a) => (
        <aside key={a.id} aria-label="Announcement" className="mb-4 flex items-start gap-3 rounded-2xl border border-secondary/30 bg-secondary/10 px-4 py-3 text-sm">
          <Megaphone className="mt-0.5 size-4 shrink-0 text-secondary" aria-hidden="true" />
          <p>
            <span className="font-medium">{a.title}.</span> <span className="text-muted">{a.body}</span>{" "}
            {a.href && (
              <Link href={a.href} className="font-medium text-primary hover:underline">
                Learn more
              </Link>
            )}
          </p>
        </aside>
      ))}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">{isNew ? "Welcome to Analyst Forge" : "Welcome back"}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{isNew ? `Let's get started, ${firstName}` : `Good to see you, ${firstName}`}</h1>
        </div>
        <Link href="/achievements" className="focus-ring flex items-center gap-3 lift rounded-2xl border border-border bg-card px-4 py-3 hover:border-primary/50">
          <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-sm font-bold text-primary">{lvl.level}</span>
          <span className="min-w-40">
            <span className="flex justify-between text-sm">
              <span className="font-medium">{levelTitle(lvl.level)}</span>
              <span className="tabular-nums text-muted">{p.xp.toLocaleString()} XP</span>
            </span>
            <Progress value={lvl.progress * 100} label="Progress to next level" className="mt-1.5 h-1.5" />
            <span className="mt-1 block text-xs text-muted">{lvl.toNext} XP to level {lvl.level + 1}</span>
          </span>
        </Link>
      </div>

      {/* Continue / start */}
      {resume?.next ? (
        <section className="mb-6 overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-6" aria-label="Continue learning">
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <SubjectIcon icon={resume.subjectIcon} accent={resume.subjectAccent} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-primary">Continue learning · {resume.subjectName}</p>
              <h2 className="mt-1 truncate text-xl font-semibold">{resume.next.title}</h2>
              <p className="mt-1 text-sm text-muted">
                {resume.courseTitle} · lesson {Math.min(resume.done + 1, resume.total)} of {resume.total} · {resume.next.minutes} min
              </p>
              <Progress value={(resume.done / Math.max(1, resume.total)) * 100} label={`${resume.courseTitle} progress`} className="mt-3 max-w-md" />
            </div>
            <Button asChild size="lg">
              <Link href={resume.next.href}>
                <PlayCircle aria-hidden /> Resume
              </Link>
            </Button>
          </div>
        </section>
      ) : starter ? (
        <section className="mb-6 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-6" aria-label="Recommended first lesson">
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <Sparkles className="size-7" aria-hidden />
            </span>
            <div className="flex-1">
              <p className="text-sm text-primary">Recommended first lesson</p>
              <h2 className="mt-1 text-xl font-semibold">{starter.title}</h2>
              <p className="mt-1 text-sm text-muted">
                {starter.course} · {starter.minutes} min. Or pick any subject from the catalogue.
              </p>
            </div>
            <div className="flex gap-2">
              <Button asChild size="lg">
                <Link href={starter.href}>Start learning</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/courses">Browse courses</Link>
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Stats */}
      <div className="stagger mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Learning streak">
          <div className="flex items-center gap-3">
            <Flame className={cn("size-8", stats.streak > 0 ? "text-warning" : "text-muted/50")} aria-hidden />
            <div>
              <p className="text-2xl font-semibold tabular-nums">
                {stats.streak} <span className="text-sm font-normal text-muted">{stats.streak === 1 ? "day" : "days"}</span>
              </p>
              <p className="text-xs text-muted">{stats.active_today ? "You've learned today" : stats.streak > 0 ? "Learn today to keep it going" : "Complete a lesson or quiz to start one"}</p>
            </div>
          </div>
          <ol className="mt-4 flex justify-between" aria-label="Active days this week">
            {week.map((d, i) => (
              <li key={d} className="flex flex-col items-center gap-1">
                <span className={cn("size-6 rounded-full border", active.has(d) ? "border-warning bg-warning/80" : "border-border")} aria-label={`${DAYS[i]}: ${active.has(d) ? "active" : "no activity"}`} />
                <span className="text-[10px] text-muted">{DAYS[i][0]}</span>
              </li>
            ))}
          </ol>
        </StatCard>
        <StatCard title="Daily goal">
          <div className="flex items-center gap-4">
            <Ring value={stats.xp_today / p.daily_goal_xp} tone={stats.xp_today >= p.daily_goal_xp ? "success" : "primary"} label={`${stats.xp_today} of ${p.daily_goal_xp} XP today`}>
              {Math.min(100, Math.round((stats.xp_today / p.daily_goal_xp) * 100))}%
            </Ring>
            <div>
              <p className="text-2xl font-semibold tabular-nums">
                {stats.xp_today}
                <span className="text-sm font-normal text-muted"> / {p.daily_goal_xp} XP</span>
              </p>
              <p className="text-xs text-muted">{stats.xp_today >= p.daily_goal_xp ? "Goal reached. Nice work." : `${p.daily_goal_xp - stats.xp_today} XP to go today`}</p>
            </div>
          </div>
          <Link href="/profile#goals" className="mt-4 inline-block text-xs text-primary hover:underline">
            Change goal
          </Link>
        </StatCard>
        <StatCard title="Weekly goal">
          <div className="flex items-center gap-4">
            <Ring value={stats.lessons_week / p.weekly_goal_lessons} tone={stats.lessons_week >= p.weekly_goal_lessons ? "success" : "primary"} label={`${stats.lessons_week} of ${p.weekly_goal_lessons} lessons this week`}>
              {stats.lessons_week}/{p.weekly_goal_lessons}
            </Ring>
            <div>
              <p className="font-medium">Lessons this week</p>
              <p className="text-xs text-muted">{stats.xp_week} XP earned since Monday</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted">{stats.lessons_total} lessons completed in total</p>
        </StatCard>
        <StatCard title="Quiz performance">
          {stats.attempts > 0 ? (
            <>
              <div className="flex items-center gap-4">
                <Ring value={(stats.avg_accuracy ?? 0) / 100} tone={(stats.avg_accuracy ?? 0) >= 70 ? "success" : "warning"} label={`Average accuracy ${stats.avg_accuracy}%`}>
                  {stats.avg_accuracy}%
                </Ring>
                <div>
                  <p className="font-medium">Average accuracy</p>
                  <p className="text-xs text-muted">
                    {stats.quizzes_passed} passed · {stats.attempts} attempts
                  </p>
                </div>
              </div>
              <Link href="/my-learning#history" className="mt-4 inline-block text-xs text-primary hover:underline">
                Quiz history
              </Link>
            </>
          ) : (
            <div className="text-sm text-muted">
              <ListChecks className="mb-2 size-6" aria-hidden />
              No quizzes yet. Each lesson ends with a short topic quiz.
            </div>
          )}
        </StatCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <Panel
            title="Your courses"
            action={
              <Link href="/my-learning" className="text-sm text-primary hover:underline">
                My Learning
              </Link>
            }
          >
            {courses.length === 0 ? (
              <EmptyState icon={<BookOpen className="size-6" />} title="No courses yet" description="Open any lesson to enrol in its course automatically. Your progress will appear here." action={<Button asChild size="sm"><Link href="/courses">Explore courses</Link></Button>} />
            ) : (
              <ul className="flex flex-col gap-4">
                {courses.slice(0, 5).map((c) => (
                  <li key={c.courseId} className="flex items-center gap-4">
                    <SubjectIcon icon={c.subjectIcon} accent={c.subjectAccent} size="sm" />
                    <div className="min-w-0 flex-1">
                      <Link href={c.courseHref} className="block truncate font-medium hover:text-primary">
                        {c.courseTitle}
                      </Link>
                      <div className="mt-1.5 flex items-center gap-3">
                        <Progress value={(c.done / Math.max(1, c.total)) * 100} label={`${c.courseTitle} progress`} className="h-1.5" />
                        <span className="shrink-0 text-xs tabular-nums text-muted">
                          {c.done}/{c.total}
                        </span>
                      </div>
                    </div>
                    {c.completed ? (
                      <Badge variant="success">
                        <CheckCircle2 className="size-3" aria-hidden /> Done
                      </Badge>
                    ) : (
                      c.next && (
                        <Button asChild size="xs" variant="secondary">
                          <Link href={c.next.href}>Continue</Link>
                        </Button>
                      )
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Recent quiz results">
            {attempts.length === 0 ? (
              <p className="text-sm text-muted">Your quiz scores will appear here after your first attempt.</p>
            ) : (
              <ul className="divide-y divide-border">
                {attempts.map((a) => (
                  <li key={a.id}>
                    <Link href={`/quizzes/attempt/${a.id}`} className="focus-ring -mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-surface/60">
                      {a.passed ? <CheckCircle2 className="size-4 shrink-0 text-success" aria-label="Passed" /> : <TrendingDown className="size-4 shrink-0 text-warning" aria-label="Not passed" />}
                      <span className="min-w-0 flex-1 truncate text-sm">{a.quiz.title}</span>
                      <span className="text-xs text-muted">{timeAgo(a.submittedAt)}</span>
                      <span className="w-10 text-right text-sm font-medium tabular-nums">{Math.round(a.accuracy)}%</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Needs revision">
            {weak.length === 0 ? (
              <div className="text-sm text-muted">
                <Target className="mb-2 size-6" aria-hidden />
                {stats.attempts > 0 ? "No weak topics right now. Topics below 70% accuracy show up here." : "Take a few quizzes and we'll point out topics worth revisiting."}
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {weak.map((w) => (
                  <li key={`${w.subject}-${w.topic}`} className="text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium">{w.topic}</span>
                      <span className="tabular-nums text-warning">{Math.round(w.accuracy)}%</span>
                    </div>
                    <p className="text-xs text-muted">
                      {w.subject} · {w.total} answers
                      {w.lesson && (
                        <>
                          {" · "}
                          <Link href={w.lesson.href} className="text-primary hover:underline">
                            Review lesson
                          </Link>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Recent activity"
            action={
              <span className="flex items-center gap-1 text-xs text-muted">
                <Zap className="size-3.5 text-primary" aria-hidden /> {stats.badges} badges
              </span>
            }
          >
            {activity.length === 0 ? (
              <div className="text-sm text-muted">
                <Activity className="mb-2 size-6" aria-hidden />
                Completed lessons, quizzes and badges will show up here.
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {activity.map((a) => (
                  <li key={a.id} className="flex gap-3 text-sm">
                    <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full", a.kind === "achievement" ? "bg-warning/15 text-warning" : "bg-primary/10 text-primary")}>
                      {a.kind === "achievement" ? <Award className="size-3.5" aria-hidden /> : a.kind === "quiz_submitted" ? <ListChecks className="size-3.5" aria-hidden /> : <CheckCircle2 className="size-3.5" aria-hidden />}
                    </span>
                    <span className="min-w-0 flex-1">
                      {a.href ? (
                        <Link href={a.href} className="hover:text-primary">
                          {a.title}
                        </Link>
                      ) : (
                        a.title
                      )}
                      <span className="block text-xs text-muted">{timeAgo(a.created_at)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Link href="/achievements" className="focus-ring flex items-center justify-between lift rounded-2xl border border-border bg-card p-5 text-sm hover:border-primary/50">
            <span>
              <span className="font-medium">Achievements and leaderboard</span>
              <span className="block text-muted">See your badges, skill levels and this week's ranking.</span>
            </span>
            <ArrowRight className="size-4 text-muted" aria-hidden />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
