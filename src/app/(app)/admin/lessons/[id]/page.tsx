import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AdminForm, PublishToggle } from "@/components/admin/controls";
import { TextArea, TextInput } from "@/components/admin/inputs";
import { updateLesson } from "@/lib/admin/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Edit lesson" };

export default async function EditLesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: l } = await supabase
    .from("lessons")
    .select("id, slug, title, summary, estimated_minutes, xp_reward, is_published, content, modules!inner(title, courses!inner(slug, title, subjects!inner(slug)))")
    .eq("id", id)
    .maybeSingle();
  if (!l) notFound();
  const m = l.modules as unknown as { title: string; courses: { slug: string; title: string; subjects: { slug: string } } };
  const { data: questions } = await supabase.from("questions").select("id, prompt, type, is_published").eq("lesson_id", id).order("created_at");

  return (
    <div className="max-w-4xl">
      <Link href={`/admin/content?subject=${m.courses.subjects.slug}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> {m.courses.title} · {m.title}
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{l.title}</h2>
        <span className="flex items-center gap-3">
          <PublishToggle table="lessons" id={l.id} published={l.is_published} label={`lesson ${l.title}`} />
          <Link href={`/courses/${m.courses.subjects.slug}/${m.courses.slug}/${l.slug}`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline" target="_blank">
            Preview <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
        </span>
      </div>
      <AdminForm action={updateLesson} submitLabel="Save lesson">
        <input type="hidden" name="id" value={l.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Title" name="title" defaultValue={l.title} required minLength={3} maxLength={120} />
          <TextInput label="Slug" name="slug" defaultValue={l.slug} required pattern="[a-z0-9-]+" />
          <TextInput label="Estimated minutes" name="estimated_minutes" type="number" min={1} max={240} defaultValue={l.estimated_minutes} />
          <TextInput label="XP on completion" name="xp_reward" type="number" min={0} max={200} defaultValue={l.xp_reward} />
        </div>
        <TextArea label="Summary" name="summary" defaultValue={l.summary ?? ""} required minLength={3} maxLength={300} />
        <TextArea
          label="Lesson content (JSON)"
          name="content"
          defaultValue={JSON.stringify(l.content, null, 2)}
          mono
          rows={24}
          spellCheck={false}
          hint="Sections: objectives, explanation, keyTerms, syntax, steps, examples, scenario, mistakes, practice, interview, summary. It is validated before saving, so a mistake can't break the lesson page."
        />
      </AdminForm>

      <section aria-labelledby="lq" className="mt-10">
        <div className="flex items-center justify-between">
          <h3 id="lq" className="font-semibold">
            Questions for this lesson ({questions?.length ?? 0})
          </h3>
          <Link href={`/admin/questions/new?lesson=${l.id}`} className="text-sm font-medium text-primary hover:underline">
            Add a question
          </Link>
        </div>
        <ul className="mt-3 space-y-2">
          {questions?.map((q) => (
            <li key={q.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm">
              <Link href={`/admin/questions/${q.id}`} className="line-clamp-1 hover:text-primary">
                {q.prompt}
              </Link>
              <PublishToggle table="questions" id={q.id} published={q.is_published} label="question" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
