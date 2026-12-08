import Link from "next/link";
import { AdminForm, PublishToggle } from "@/components/admin/controls";
import { Select, TextInput } from "@/components/admin/inputs";
import { QUIZ_KIND_LABEL } from "@/components/catalog/quiz-card";
import { updateQuizSettings } from "@/lib/admin/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Quizzes" };

export default async function QuizzesAdmin({ searchParams }: { searchParams: Promise<{ subject?: string; kind?: string }> }) {
  const { subject, kind } = await searchParams;
  const supabase = await createClient();
  const { data: subjects } = await supabase.from("subjects").select("id, slug, name").order("sort_order");
  const current = subjects?.find((s) => s.slug === subject) ?? subjects?.[0];
  let query = supabase.from("quizzes").select("id, slug, title, kind, question_count, pass_percent, time_limit_seconds, feedback_mode, shuffle_questions, xp_reward, is_published").order("sort_order");
  if (current) query = query.eq("subject_id", current.id);
  query = query.eq("kind", (kind ?? "chapter") as "chapter");
  const { data: quizzes } = await query;

  return (
    <div>
      <form className="mb-5 flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Subject</span>
          <select name="subject" defaultValue={current?.slug} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
            {subjects?.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Kind</span>
          <select name="kind" defaultValue={kind ?? "chapter"} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
            {["topic", "chapter", "final"].map((k) => (
              <option key={k} value={k}>
                {QUIZ_KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <button className="rounded-lg border border-border px-3 py-2 text-sm hover:border-primary">Show</button>
      </form>
      <p className="mb-4 text-sm text-muted">Add questions to a topic quiz by tying them to its lesson in the question editor. Chapter tests and final assessments are rebuilt from lesson questions by the content pipeline.</p>
      <div className="space-y-4">
        {quizzes?.map((qz) => (
          <details key={qz.id} className="rounded-2xl border border-border bg-card">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3">
              <span>
                <span className="font-medium">{qz.title}</span>
                <span className="ml-2 text-xs text-muted">
                  {qz.question_count} questions · pass {qz.pass_percent}% · {qz.time_limit_seconds ? `${Math.round(qz.time_limit_seconds / 60)} min` : "untimed"} · {qz.feedback_mode === "instant" ? "instant feedback" : "feedback at end"}
                </span>
              </span>
              <span className="flex items-center gap-3">
                <Link href={`/quizzes/${qz.slug}`} className="text-xs text-primary hover:underline">
                  Preview
                </Link>
                <PublishToggle table="quizzes" id={qz.id} published={qz.is_published} label={`quiz ${qz.title}`} />
              </span>
            </summary>
            <div className="border-t border-border p-4">
              <AdminForm action={updateQuizSettings} submitLabel="Save settings">
                <input type="hidden" name="id" value={qz.id} />
                <div className="grid gap-4 sm:grid-cols-3">
                  <TextInput uid={qz.id} label="Title" name="title" defaultValue={qz.title} className="sm:col-span-3" required />
                  <TextInput uid={qz.id} label="Pass mark (%)" name="pass_percent" type="number" min={1} max={100} defaultValue={qz.pass_percent} />
                  <TextInput uid={qz.id} label="Time limit (minutes, 0 = none)" name="time_limit_minutes" type="number" min={0} max={240} defaultValue={qz.time_limit_seconds ? Math.round(qz.time_limit_seconds / 60) : 0} />
                  <TextInput uid={qz.id} label="XP for passing" name="xp_reward" type="number" min={0} max={500} defaultValue={qz.xp_reward} />
                  <Select
                    uid={qz.id}
                    label="Feedback"
                    name="feedback_mode"
                    defaultValue={qz.feedback_mode}
                    options={[
                      { value: "instant", label: "After each answer (practice)" },
                      { value: "end", label: "When submitted (assessment)" },
                    ]}
                  />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="shuffle_questions" defaultChecked={qz.shuffle_questions} className="accent-[rgb(var(--primary))]" /> Shuffle question order
                </label>
              </AdminForm>
            </div>
          </details>
        ))}
        {!quizzes?.length && <p className="text-sm text-muted">No quizzes of this kind for this subject.</p>}
      </div>
    </div>
  );
}
