import Link from "next/link";
import { timeAgo } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Overview" };

function StatCard({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value.toLocaleString()}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

export default async function AdminOverview() {
  const supabase = await createClient();
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const [users, active, lessons, drafts, questions, attempts, passed, solves, recent] = await Promise.all([
    count(supabase.from("profiles").select("id", { count: "exact", head: true })),
    count(supabase.from("profiles").select("id", { count: "exact", head: true }).gte("last_active_date", weekAgo.slice(0, 10))),
    count(supabase.from("lessons").select("id", { count: "exact", head: true }).eq("is_published", true)),
    count(supabase.from("lessons").select("id", { count: "exact", head: true }).eq("is_published", false)),
    count(supabase.from("questions").select("id", { count: "exact", head: true })),
    count(supabase.from("quiz_attempts").select("id", { count: "exact", head: true }).not("submitted_at", "is", null).gte("submitted_at", weekAgo)),
    count(supabase.from("quiz_attempts").select("id", { count: "exact", head: true }).eq("passed", true).gte("submitted_at", weekAgo)),
    count(supabase.from("challenge_solves").select("user_id", { count: "exact", head: true }).gte("solved_at", weekAgo)),
    supabase.from("activity_events").select("id, kind, title, created_at, profiles(display_name)").order("created_at", { ascending: false }).limit(12),
  ]);

  return (
    <div className="space-y-8">
      <section aria-labelledby="stats-h">
        <h2 id="stats-h" className="sr-only">
          Platform numbers
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Registered users" value={users} hint={`${active} active in the last 7 days`} />
          <StatCard label="Published lessons" value={lessons} hint={`${drafts} drafts`} />
          <StatCard label="Quiz attempts (7 days)" value={attempts} hint={`${passed} passed`} />
          <StatCard label="Practice solves (7 days)" value={solves} hint={`${questions} questions in the bank`} />
        </div>
      </section>
      <section aria-labelledby="activity-h" className="rounded-2xl border border-border bg-card p-5">
        <h2 id="activity-h" className="font-semibold">
          Recent learner activity
        </h2>
        {recent.data?.length ? (
          <ul className="mt-3 divide-y divide-border text-sm">
            {recent.data.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                <span>
                  <span className="font-medium">{(a.profiles as unknown as { display_name: string } | null)?.display_name ?? "A learner"}</span> <span className="text-muted">{a.title}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">{timeAgo(a.created_at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No learner activity yet.</p>
        )}
      </section>
      <p className="text-sm text-muted">
        Start with <Link href="/admin/content" className="text-primary hover:underline">courses and lessons</Link> to edit content, or <Link href="/admin/questions/new" className="text-primary hover:underline">add a question</Link>.
      </p>
    </div>
  );
}
