import Link from "next/link";
import { Plus } from "lucide-react";
import { PublishToggle } from "@/components/admin/controls";
import { Badge } from "@/components/ui/badge";
import { QUESTION_TYPE_LABEL, type QuestionType } from "@/lib/content/schema";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Questions" };
const PAGE = 50;

export default async function QuestionsAdmin({ searchParams }: { searchParams: Promise<{ subject?: string; q?: string; page?: string }> }) {
  const { subject, q, page } = await searchParams;
  const p = Math.max(Number(page) || 1, 1);
  const supabase = await createClient();
  const { data: subjects } = await supabase.from("subjects").select("id, slug, name").order("sort_order");
  const current = subjects?.find((s) => s.slug === subject);
  let query = supabase.from("questions").select("id, prompt, type, topic, difficulty, is_published, lessons(title)", { count: "exact" }).order("created_at", { ascending: false }).range((p - 1) * PAGE, p * PAGE - 1);
  if (current) query = query.eq("subject_id", current.id);
  if (q) query = query.ilike("prompt", `%${q.replace(/[%_]/g, "")}%`);
  const { data: rows, count } = await query;
  const pages = Math.max(Math.ceil((count ?? 0) / PAGE), 1);
  const qs = (n: number) => `/admin/questions?${new URLSearchParams({ ...(subject ? { subject } : {}), ...(q ? { q } : {}), page: String(n) })}`;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <form className="flex flex-wrap items-end gap-2" role="search">
          <label className="text-sm">
            <span className="mb-1 block font-medium">Subject</span>
            <select name="subject" defaultValue={subject ?? ""} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
              <option value="">All subjects</option>
              {subjects?.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Search prompts</span>
            <input name="q" defaultValue={q ?? ""} className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <button className="rounded-lg border border-border px-3 py-2 text-sm hover:border-primary">Filter</button>
        </form>
        <Link href="/admin/questions/new" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
          <Plus className="size-4" aria-hidden="true" /> New question
        </Link>
      </div>
      <p className="mb-3 text-sm text-muted">{count ?? 0} questions</p>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-left text-xs uppercase tracking-wider text-muted">
            <tr>
              <th scope="col" className="px-4 py-2.5">Prompt</th>
              <th scope="col" className="px-4 py-2.5">Type</th>
              <th scope="col" className="px-4 py-2.5">Topic</th>
              <th scope="col" className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows?.map((r) => (
              <tr key={r.id}>
                <td className="max-w-md px-4 py-2.5">
                  <Link href={`/admin/questions/${r.id}`} className="line-clamp-2 hover:text-primary">
                    {r.prompt}
                  </Link>
                  {r.lessons && <span className="text-xs text-muted">{(r.lessons as unknown as { title: string }).title}</span>}
                </td>
                <td className="px-4 py-2.5">
                  <Badge variant="neutral">{QUESTION_TYPE_LABEL[r.type as QuestionType]}</Badge>
                </td>
                <td className="px-4 py-2.5 text-muted">{r.topic}</td>
                <td className="px-4 py-2.5">
                  <PublishToggle table="questions" id={r.id} published={r.is_published} label="question" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows?.length && <p className="p-6 text-center text-sm text-muted">No questions match.</p>}
      </div>
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center gap-3 text-sm">
          {p > 1 && <Link href={qs(p - 1)} className="text-primary hover:underline">Previous</Link>}
          <span className="text-muted">
            Page {p} of {pages}
          </span>
          {p < pages && <Link href={qs(p + 1)} className="text-primary hover:underline">Next</Link>}
        </nav>
      )}
    </div>
  );
}
