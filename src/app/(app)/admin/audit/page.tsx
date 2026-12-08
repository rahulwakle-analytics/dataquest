import { requireAdmin } from "@/lib/auth/session";
import { timeAgo } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Audit log" };

export default async function AuditAdmin() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: rows } = await supabase.from("audit_logs").select("id, action, entity_type, entity_id, details, created_at, profiles(display_name)").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <caption className="sr-only">The 200 most recent administrative changes</caption>
        <thead className="bg-elevated text-left text-xs uppercase tracking-wider text-muted">
          <tr>
            <th scope="col" className="px-4 py-2.5">When</th>
            <th scope="col" className="px-4 py-2.5">Who</th>
            <th scope="col" className="px-4 py-2.5">Action</th>
            <th scope="col" className="px-4 py-2.5">Target</th>
            <th scope="col" className="px-4 py-2.5">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows?.map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap px-4 py-2.5 text-muted" title={new Date(r.created_at).toISOString()}>
                {timeAgo(r.created_at)}
              </td>
              <td className="px-4 py-2.5">{(r.profiles as unknown as { display_name: string } | null)?.display_name ?? "Unknown"}</td>
              <td className="px-4 py-2.5 font-mono text-xs">{r.action}</td>
              <td className="px-4 py-2.5 text-xs text-muted">
                {r.entity_type} {r.entity_id?.slice(0, 8)}
              </td>
              <td className="max-w-xs truncate px-4 py-2.5 font-mono text-xs text-muted">{JSON.stringify(r.details)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows?.length && <p className="p-6 text-center text-sm text-muted">No changes recorded yet.</p>}
    </div>
  );
}
