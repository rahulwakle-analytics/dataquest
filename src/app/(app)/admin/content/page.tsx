import Link from "next/link";
import { Pencil } from "lucide-react";
import { AdminForm, PublishToggle } from "@/components/admin/controls";
import { Select, TextArea, TextInput } from "@/components/admin/inputs";
import { Badge } from "@/components/ui/badge";
import { createCourse, createLesson, createModule } from "@/lib/admin/actions";
import { LEVEL_LABEL } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Courses and lessons" };

type Lesson = { id: string; slug: string; title: string; sort_order: number; is_published: boolean };
type Mod = { id: string; title: string; sort_order: number; is_published: boolean; lessons: Lesson[] };
type Course = { id: string; slug: string; title: string; level: keyof typeof LEVEL_LABEL; sort_order: number; is_published: boolean; modules: Mod[] };
type Subject = { id: string; slug: string; name: string; sort_order: number; is_published: boolean; courses: Course[] };

const bySort = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

export default async function ContentAdmin({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const { subject: selected } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("subjects")
    .select("id, slug, name, sort_order, is_published, courses(id, slug, title, level, sort_order, is_published, modules(id, title, sort_order, is_published, lessons(id, slug, title, sort_order, is_published)))")
    .order("sort_order");
  const subjects = ((data ?? []) as unknown as Subject[]).map((s) => ({ ...s, courses: s.courses.sort(bySort).map((c) => ({ ...c, modules: c.modules.sort(bySort).map((m) => ({ ...m, lessons: m.lessons.sort(bySort) })) })) }));
  const current = subjects.find((s) => s.slug === selected) ?? subjects[0];
  const allCourses = subjects.flatMap((s) => s.courses.map((c) => ({ value: c.id, label: `${s.name}: ${c.title}` })));
  const allModules = subjects.flatMap((s) => s.courses.flatMap((c) => c.modules.map((m) => ({ value: m.id, label: `${c.title}: ${m.title}` }))));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <nav aria-label="Subjects" className="mb-5 flex flex-wrap gap-2">
          {subjects.map((s) => (
            <Link
              key={s.id}
              href={`/admin/content?subject=${s.slug}`}
              aria-current={s.id === current?.id ? "page" : undefined}
              className={s.id === current?.id ? "rounded-full border border-primary bg-primary/10 px-3 py-1 text-sm" : "rounded-full border border-border px-3 py-1 text-sm text-muted hover:text-foreground"}
            >
              {s.name}
            </Link>
          ))}
        </nav>
        {current && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
              <span className="font-semibold">{current.name}</span>
              <PublishToggle table="subjects" id={current.id} published={current.is_published} label={`subject ${current.name}`} />
            </div>
            {current.courses.length === 0 && <p className="text-sm text-muted">No courses yet. Create one with the form on the right.</p>}
            {current.courses.map((c) => (
              <section key={c.id} aria-label={c.title} className="rounded-2xl border border-border bg-card">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold">{c.title}</span>
                    <Badge variant="neutral">{LEVEL_LABEL[c.level]}</Badge>
                  </span>
                  <PublishToggle table="courses" id={c.id} published={c.is_published} label={`course ${c.title}`} />
                </header>
                <div className="divide-y divide-border">
                  {c.modules.length === 0 && <p className="px-4 py-3 text-sm text-muted">No modules yet.</p>}
                  {c.modules.map((m) => (
                    <div key={m.id} className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium">{m.title}</span>
                        <PublishToggle table="modules" id={m.id} published={m.is_published} label={`module ${m.title}`} />
                      </div>
                      <ul className="mt-2 space-y-1">
                        {m.lessons.map((l) => (
                          <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-elevated">
                            <Link href={`/admin/lessons/${l.id}`} className="inline-flex items-center gap-2 hover:text-primary">
                              <Pencil className="size-3.5 text-muted" aria-hidden="true" /> {l.title}
                            </Link>
                            <PublishToggle table="lessons" id={l.id} published={l.is_published} label={`lesson ${l.title}`} />
                          </li>
                        ))}
                        {m.lessons.length === 0 && <li className="px-2 text-sm text-muted">No lessons yet.</li>}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <aside className="space-y-6">
        <section aria-labelledby="new-course" className="rounded-2xl border border-border bg-card p-4">
          <h2 id="new-course" className="mb-3 font-semibold">New course</h2>
          <AdminForm action={createCourse} submitLabel="Create course" resetOnSuccess>
            <Select uid="c" label="Subject" name="subject_id" options={subjects.map((s) => ({ value: s.id, label: s.name }))} defaultValue={current?.id} />
            <TextInput uid="c" label="Title" name="title" required minLength={3} maxLength={120} />
            <TextInput uid="c" label="Slug" name="slug" required pattern="[a-z0-9-]+" hint="Lowercase letters, numbers and hyphens. Used in the URL." />
            <Select uid="c" label="Level" name="level" options={Object.entries(LEVEL_LABEL).map(([value, label]) => ({ value, label }))} />
            <TextArea uid="c" label="Summary" name="summary" required minLength={3} maxLength={300} />
          </AdminForm>
        </section>
        <section aria-labelledby="new-module" className="rounded-2xl border border-border bg-card p-4">
          <h2 id="new-module" className="mb-3 font-semibold">New module</h2>
          <AdminForm action={createModule} submitLabel="Create module" resetOnSuccess>
            <Select uid="m" label="Course" name="course_id" options={allCourses} />
            <TextInput uid="m" label="Title" name="title" required minLength={3} />
            <TextInput uid="m" label="Slug" name="slug" required pattern="[a-z0-9-]+" />
            <TextArea uid="m" label="Summary" name="summary" required minLength={3} maxLength={300} />
          </AdminForm>
        </section>
        <section aria-labelledby="new-lesson" className="rounded-2xl border border-border bg-card p-4">
          <h2 id="new-lesson" className="mb-3 font-semibold">New lesson</h2>
          <AdminForm action={createLesson} submitLabel="Create lesson" resetOnSuccess>
            <Select uid="l" label="Module" name="module_id" options={allModules} />
            <TextInput uid="l" label="Title" name="title" required minLength={3} />
            <TextInput uid="l" label="Slug" name="slug" required pattern="[a-z0-9-]+" />
            <TextInput uid="l" label="Minutes" name="estimated_minutes" type="number" min={1} max={240} defaultValue={10} />
            <TextArea uid="l" label="Summary" name="summary" required minLength={3} maxLength={300} />
          </AdminForm>
          <p className="mt-3 text-xs text-muted">New content starts as a draft. Learners only see it once you publish the lesson, its module, course and subject.</p>
        </section>
      </aside>
    </div>
  );
}
