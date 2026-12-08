import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Trophy } from "lucide-react";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { BadgeIcon } from "@/components/dashboard/badge-icon";
import { Panel } from "@/components/dashboard/widgets";
import { PageShell, PageTitle } from "@/components/page-shell";
import { Avatar } from "@/components/shell/user-menu";
import { Progress } from "@/components/ui/progress";
import { requireViewer } from "@/lib/auth/session";
import { listSubjects } from "@/lib/catalog/queries";
import { timeAgo } from "@/lib/format";
import { levelForXp, levelTitle, skillTier } from "@/lib/gamification/levels";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Achievements", robots: { index: false } };

type Props = { searchParams: Promise<{ board?: string }> };

export default async function AchievementsPage({ searchParams }: Props) {
  const viewer = await requireViewer("/achievements");
  const board = (await searchParams).board === "all" ? "all" : "week";
  const supabase = await createClient();
  const [{ data: all }, { data: earned }, { data: metrics }, { data: subjectXp }, { data: leaders }, subjects] = await Promise.all([
    supabase.from("achievements").select("id, slug, name, description, icon, metric, threshold, xp_reward").order("sort_order"),
    supabase.from("user_achievements").select("achievement_id, earned_at").eq("user_id", viewer.id),
    supabase.rpc("get_my_metrics"),
    supabase.rpc("get_subject_xp"),
    supabase.rpc("get_leaderboard", { p_period: board, p_limit: 20 }),
    listSubjects(),
  ]);
  const got = new Map((earned ?? []).map((e) => [e.achievement_id, e.earned_at]));
  const m = (metrics ?? {}) as Record<string, number>;
  const xpBySubject = new Map((subjectXp ?? []).map((r) => [r.subject_id, Number(r.xp)]));
  const lvl = levelForXp(viewer.profile.xp);
  const meOnBoard = (leaders ?? []).some((l) => l.is_me);

  return (
    <PageShell width="wide">
      <PageTitle title="Achievements" description="Badges, skill levels and the weekly leaderboard. Everything here is calculated from your recorded lessons, quizzes and challenges." />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-5 rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-6 sm:flex-row sm:items-center" aria-label="Level">
            <span className="grid size-20 place-items-center rounded-2xl bg-primary/15 text-3xl font-bold text-primary">{lvl.level}</span>
            <div className="flex-1">
              <p className="text-sm text-muted">Level {lvl.level}</p>
              <p className="text-xl font-semibold">{levelTitle(lvl.level)}</p>
              <Progress value={lvl.progress * 100} label="Progress to next level" className="mt-3" />
              <p className="mt-1.5 text-xs text-muted">
                {viewer.profile.xp.toLocaleString()} XP · {lvl.toNext} XP to level {lvl.level + 1}
              </p>
            </div>
          </section>

          <Panel title={`Badges (${got.size} of ${(all ?? []).length})`}>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {(all ?? []).map((a) => {
                const earnedAt = got.get(a.id);
                const current = Math.min(m[a.metric] ?? 0, a.threshold);
                return (
                  <li key={a.id} className={cn("flex gap-3 rounded-xl border p-4", earnedAt ? "border-warning/30 bg-warning/5" : "border-border")}>
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", earnedAt ? "bg-warning/15 text-warning" : "bg-surface text-muted")}>
                      {earnedAt ? <BadgeIcon name={a.icon} className="size-5" /> : <Lock className="size-4" aria-hidden />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{a.name}</p>
                      <p className="text-xs text-muted">{a.description}</p>
                      {earnedAt ? (
                        <p className="mt-1.5 text-xs text-warning">
                          Earned {timeAgo(earnedAt)}
                          {a.xp_reward > 0 && ` · +${a.xp_reward} XP`}
                        </p>
                      ) : (
                        <div className="mt-2">
                          <Progress value={(current / a.threshold) * 100} label={`${a.name} progress`} className="h-1.5" />
                          <p className="mt-1 text-xs tabular-nums text-muted">
                            {current.toLocaleString()} / {a.threshold.toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Skill levels">
            <p className="mb-4 text-sm text-muted">Based on XP earned in each subject: Beginner from your first XP, Practitioner at 200, Proficient at 600 and Expert at 1,500.</p>
            <ul className="grid gap-4 sm:grid-cols-2">
              {subjects.map((s) => {
                const xp = xpBySubject.get(s.id) ?? 0;
                const tier = skillTier(xp);
                return (
                  <li key={s.id} className="flex items-center gap-3">
                    <SubjectIcon icon={s.icon} accent={s.accent} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2 text-sm">
                        <Link href={`/courses/${s.slug}`} className="truncate font-medium hover:text-primary">
                          {s.name}
                        </Link>
                        <span className={cn("shrink-0 text-xs", xp ? "text-foreground" : "text-muted")}>{tier.label}</span>
                      </div>
                      <Progress value={tier.next ? (xp / tier.next) * 100 : 100} label={`${s.name} skill`} className="mt-1.5 h-1.5" />
                      <p className="mt-1 text-xs tabular-nums text-muted">{xp} XP</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        <Panel
          title="Leaderboard"
          className="self-start"
          action={
            <div role="tablist" aria-label="Leaderboard period" className="flex rounded-lg border border-border p-0.5 text-xs">
              {(["week", "all"] as const).map((b) => (
                <Link key={b} role="tab" aria-selected={board === b} href={`/achievements?board=${b}`} scroll={false} className={cn("rounded-md px-2.5 py-1", board === b ? "bg-surface text-foreground" : "text-muted")}>
                  {b === "week" ? "This week" : "All time"}
                </Link>
              ))}
            </div>
          }
        >
          {(leaders ?? []).length === 0 ? (
            <div className="py-6 text-center text-sm text-muted">
              <Trophy className="mx-auto mb-2 size-6" aria-hidden />
              {board === "week" ? "No XP earned this week yet. Be the first." : "No learners on the board yet."}
            </div>
          ) : (
            <ol className="flex flex-col gap-1">
              {(leaders ?? []).map((l) => (
                <li key={l.user_id} className={cn("flex items-center gap-3 rounded-lg px-2 py-2", l.is_me && "bg-primary/10")}>
                  <span className={cn("w-6 text-center text-sm font-semibold tabular-nums", Number(l.rank) <= 3 ? "text-warning" : "text-muted")}>{l.rank}</span>
                  <Avatar name={l.display_name} url={l.avatar_url} size={28} />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {l.display_name}
                    {l.is_me && <span className="ml-1 text-xs text-muted">(you)</span>}
                  </span>
                  <span className="text-sm tabular-nums text-muted">{Number(l.xp).toLocaleString()} XP</span>
                </li>
              ))}
            </ol>
          )}
          {!viewer.profile.leaderboard_opt_in ? (
            <p className="mt-4 text-xs text-muted">
              You are hidden from the leaderboard.{" "}
              <Link href="/profile" className="text-primary hover:underline">
                Change in settings
              </Link>
            </p>
          ) : (
            !meOnBoard && <p className="mt-4 text-xs text-muted">Earn XP {board === "week" ? "this week" : ""} to appear on the board.</p>
          )}
        </Panel>
      </div>
    </PageShell>
  );
}
