import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { QuestionForm, type QuestionValues } from "@/components/admin/question-form";
import { subjectAndLessonOptions } from "@/lib/admin/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Edit question" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function QuestionPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lesson?: string }> }) {
  const { id } = await params;
  const { lesson } = await searchParams;
  const opts = await subjectAndLessonOptions();
  const supabase = await createClient();
  let initial: QuestionValues;

  if (id === "new") {
    const preset = lesson && UUID.test(lesson) ? opts.lessons.find((l) => l.value === lesson) : undefined;
    initial = { subject_id: preset?.subject ?? opts.subjects[0]?.value ?? "", lesson_id: preset?.value ?? null, topic: "", difficulty: "easy", type: "single", prompt: "", context: null, code: null, code_language: null, explanation: "", is_published: true, options: [] };
  } else {
    if (!UUID.test(id)) notFound();
    const { data: q } = await supabase.from("questions").select("*, question_options(label, is_correct, rationale, sort_order)").eq("id", id).maybeSingle();
    if (!q) notFound();
    const { question_options, ...rest } = q;
    initial = { ...rest, options: [...question_options].sort((a, b) => a.sort_order - b.sort_order) } as QuestionValues;
  }

  return (
    <div className="max-w-3xl">
      <Link href="/admin/questions" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> All questions
      </Link>
      <h2 className="mb-6 text-xl font-semibold">{id === "new" ? "New question" : "Edit question"}</h2>
      <QuestionForm initial={initial} subjects={opts.subjects} lessons={opts.lessons} />
    </div>
  );
}
