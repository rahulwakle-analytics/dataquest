import { AdminForm } from "@/components/admin/controls";
import { Select } from "@/components/admin/inputs";
import { updateUser } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth/session";
import { timeAgo } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Users and progress" };
const PAGE = 50;

export default async function UsersAdmin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const viewer = await requireAdmin();
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("profiles").select("id, display_name, role, plan, xp, current_streak, last_active_date, is_suspended, created_at").order("created_at", { ascending: false }).limit(PAGE);
  if (q) query = query.ilike("display_name", `%${q.replace(/[%_]/g, "")}%`);
  const { data: users } = await query;
  const ids = (users ?? []).map((u) => u.id);
  const [{ data: lessons }, { data: attempts }] = await Promise.all([
    ids.length ? supabase.from("lesson_progress").select("user_id").in("user_id", ids).not("completed_at", "is", null) : Promise.resolve({ data: [] as { user_id: string }[] }),
    ids.length ? supabase.from("quiz_attempts").select("user_id, passed").in("user_id", ids).not("submitted_at", "is", null) : Promise.resolve({ data: [] as { user_id: string; passed: boolean | null }[] }),
  ]);
  const tally = (rows: { user_id: string }[] | null, id: string) => (rows ?? []).filter((r) => r.user_id === id).length;

  return (
    <div>
      <form role="search" className="mb-5 flex items-end gap-2">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Search by display name</span>
          <input name="q" defaultValue={q ?? ""} className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        </label>
        <button className="rounded-lg border border-border px-3 py-2 text-sm hover:border-primary">Search</button>
      </form>
      <p className="mb-3 text-sm text-muted">Showing the {users?.length ?? 0} most recent users{q ? " matching your search" : ""}. Role and suspension changes are audited.</p>
      <div className="space-y-3">
        {users?.map((u) => (
          <details key={u.id} className="rounded-2xl border border-border bg-card">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="font-medium">
                {u.display_name ?? "Unnamed learner"} {u.id === viewer.id && <span className="text-xs text-muted">(you)</span>}
              </span>
              <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span>{u.role}</span>
                <span>{u.xp} XP</span>
                <span>{tally(lessons, u.id)} lessons</span>
                <span>
                  {(attempts ?? []).filter((a) => a.user_id === u.id && a.passed).length}/{tally(attempts, u.id)} quizzes passed
                </span>
                <span>{u.last_active_date ? `active ${timeAgo(u.last_active_date)}` : "never active"}</span>
                {u.is_suspended && <span className="font-medium text-danger">Suspended</span>}
              </span>
            </summary>
            <div className="border-t border-border p-4">
              <AdminForm action={updateUser} submitLabel="Save user">
                <input type="hidden" name="id" value={u.id} />
                <Select
                  uid={u.id}
                  label="Role"
                  name="role"
                  defaultValue={u.role}
                  className="max-w-xs"
                  options={[
                    { value: "learner", label: "Learner" },
                    { value: "editor", label: "Editor (can manage content)" },
                    { value: "admin", label: "Admin (content, users and audit log)" },
                  ]}
                />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="suspended" defaultChecked={u.is_suspended} className="accent-[rgb(var(--primary))]" /> Suspended (cannot use the app)
                </label>
                <p className="text-xs text-muted">Joined {new Date(u.created_at).toLocaleDateString()} · plan: {u.plan} · streak {u.current_streak} days</p>
              </AdminForm>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
