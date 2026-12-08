"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { AdminForm } from "@/components/admin/controls";
import { Select, TextArea, TextInput } from "@/components/admin/inputs";
import { Button } from "@/components/ui/button";
import { saveQuestion } from "@/lib/admin/actions";
import { QUESTION_TYPE_LABEL, type QuestionType } from "@/lib/content/schema";

type Option = { label: string; is_correct: boolean; rationale: string | null };
export type QuestionValues = {
  id?: string;
  subject_id: string;
  lesson_id: string | null;
  topic: string;
  difficulty: string;
  type: QuestionType;
  prompt: string;
  context: string | null;
  code: string | null;
  code_language: string | null;
  explanation: string;
  is_published: boolean;
  options: Option[];
};

export function QuestionForm({ initial, subjects, lessons }: { initial: QuestionValues; subjects: { value: string; label: string }[]; lessons: { value: string; label: string; subject: string }[] }) {
  const [type, setType] = useState<QuestionType>(initial.type);
  const [subject, setSubject] = useState(initial.subject_id);
  const [options, setOptions] = useState<Option[]>(initial.options.length ? initial.options : [{ label: "", is_correct: true, rationale: null }, { label: "", is_correct: false, rationale: null }]);
  const multi = type === "multiple";

  const changeType = (t: QuestionType) => {
    setType(t);
    if (t === "true_false") setOptions([{ label: "True", is_correct: true, rationale: null }, { label: "False", is_correct: false, rationale: null }]);
  };
  const mark = (i: number) => setOptions((o) => o.map((x, j) => ({ ...x, is_correct: multi ? (j === i ? !x.is_correct : x.is_correct) : j === i })));

  return (
    <AdminForm action={saveQuestion} submitLabel={initial.id ? "Save question" : "Create question"}>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Subject" name="subject_id" options={subjects} value={subject} onChange={(e) => setSubject(e.target.value)} />
        <Select
          label="Lesson (optional)"
          name="lesson_id"
          options={[{ value: "", label: "Not tied to a lesson" }, ...lessons.filter((l) => l.subject === subject)]}
          defaultValue={initial.lesson_id ?? ""}
        />
        <Select label="Question type" name="type" options={Object.entries(QUESTION_TYPE_LABEL).map(([value, label]) => ({ value, label }))} value={type} onChange={(e) => changeType(e.target.value as QuestionType)} />
        <Select label="Difficulty" name="difficulty" options={["easy", "medium", "hard"].map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }))} defaultValue={initial.difficulty} />
        <TextInput label="Topic" name="topic" defaultValue={initial.topic} required maxLength={80} hint="Used for weak-topic feedback, e.g. 'Joins' or 'Filter context'." />
        <TextInput label="Code language" name="code_language" defaultValue={initial.code_language ?? ""} hint="sql, excel, dax, python… only if the question shows code." />
      </div>
      <TextArea label="Prompt" name="prompt" defaultValue={initial.prompt} required minLength={3} maxLength={4000} />
      <TextArea label="Scenario or context (optional)" name="context" defaultValue={initial.context ?? ""} maxLength={4000} />
      <TextArea label="Code (optional)" name="code" defaultValue={initial.code ?? ""} mono spellCheck={false} maxLength={4000} />

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-medium">Answer options {multi ? "(select every correct option)" : "(select the correct option)"}</legend>
        {options.map((o, i) => (
          <div key={i} className="rounded-xl border border-border p-3">
            <div className="flex items-start gap-3">
              <input
                type={multi ? "checkbox" : "radio"}
                name="option_correct"
                value={i}
                checked={o.is_correct}
                onChange={() => mark(i)}
                aria-label={`Option ${i + 1} is correct`}
                className="mt-2.5 accent-[rgb(var(--primary))]"
              />
              <div className="grid flex-1 gap-2">
                <input
                  name="option_label"
                  value={o.label}
                  onChange={(e) => setOptions((all) => all.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  readOnly={type === "true_false"}
                  aria-label={`Option ${i + 1} text`}
                  required
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
                <input
                  name="option_rationale"
                  value={o.rationale ?? ""}
                  onChange={(e) => setOptions((all) => all.map((x, j) => (j === i ? { ...x, rationale: e.target.value } : x)))}
                  aria-label={`Why option ${i + 1} is right or wrong (optional)`}
                  placeholder="Why this option is right or wrong (optional)"
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
                />
              </div>
              {type !== "true_false" && options.length > 2 && (
                <Button type="button" variant="ghost" size="xs" aria-label={`Remove option ${i + 1}`} onClick={() => setOptions((all) => all.filter((_, j) => j !== i))}>
                  <X className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        ))}
        {type !== "true_false" && options.length < 6 && (
          <Button type="button" variant="outline" size="xs" onClick={() => setOptions((all) => [...all, { label: "", is_correct: false, rationale: null }])}>
            <Plus className="size-3.5" aria-hidden="true" /> Add option
          </Button>
        )}
      </fieldset>

      <TextArea label="Explanation shown after answering" name="explanation" defaultValue={initial.explanation} required minLength={3} maxLength={4000} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_published" defaultChecked={initial.is_published} className="accent-[rgb(var(--primary))]" /> Published (learners see it in quizzes)
      </label>
    </AdminForm>
  );
}
