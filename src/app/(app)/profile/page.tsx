import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound, LogOut } from "lucide-react";
import { PageShell, PageTitle } from "@/components/page-shell";
import { ProfileForm } from "@/components/profile/profile-form";
import { Avatar } from "@/components/shell/user-menu";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { requireViewer } from "@/lib/auth/session";
import { levelForXp, levelTitle } from "@/lib/gamification/levels";

export const metadata: Metadata = { title: "Profile and settings", robots: { index: false } };

export default async function ProfilePage() {
  const viewer = await requireViewer("/profile");
  const p = viewer.profile;
  const lvl = levelForXp(p.xp);
  return (
    <PageShell width="narrow">
      <PageTitle title="Profile and settings" />
      <div className="mb-10 flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
        <Avatar name={p.display_name} url={p.avatar_url} size={56} />
        <div className="flex-1">
          <p className="text-lg font-semibold">{p.display_name}</p>
          <p className="text-sm text-muted">
            Level {lvl.level} {levelTitle(lvl.level)} · {p.xp.toLocaleString()} XP · member since {new Date(p.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </p>
          <p className="mt-1 text-xs text-muted">Plan: Free. Every course, quiz and playground is included.</p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link href="/achievements">Achievements</Link>
        </Button>
      </div>
      <ProfileForm
        email={viewer.email}
        initial={{ display_name: p.display_name, username: p.username, bio: p.bio, daily_goal_xp: p.daily_goal_xp, weekly_goal_lessons: p.weekly_goal_lessons, leaderboard_opt_in: p.leaderboard_opt_in }}
      />
      <section className="mt-12 border-t border-border pt-8" aria-labelledby="account-h">
        <h2 id="account-h" className="mb-4 text-lg font-semibold">
          Account
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <Link href="/forgot-password">
              <KeyRound aria-hidden /> Change password
            </Link>
          </Button>
          <form action={signOut}>
            <Button type="submit" variant="outline">
              <LogOut aria-hidden /> Sign out
            </Button>
          </form>
        </div>
      </section>
    </PageShell>
  );
}
