/**
 * Compiles the seed curriculum (content/) into supabase/seed.sql.
 *
 *   npm run seed:build          write supabase/seed.sql
 *   npm run seed:build -- --check   fail if seed.sql is out of date (used in CI)
 *
 * IDs are deterministic (UUID v5-style hashes of stable keys), so re-running the seed updates rows in
 * place and never duplicates them. Every lesson body and question is validated with the same Zod
 * schemas the app and the admin CMS use.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { powerbiExercises, XP as PBI_XP } from "@/content/powerbi-practice";
import { pythonChallenges, XP as PY_XP } from "@/content/python-challenges";
import { sheetChallenges, XP as SHEET_XP } from "@/content/sheet-challenges";
import { sqlChallenges, XP as SQL_XP } from "@/content/sql-challenges";
import { datasets } from "@/content/datasets";
import { lessonContentSchema, questionInputSchema } from "@/lib/content/schema";
import { achievements } from "../../content/achievements";
import type { QuestionSeed, SubjectSeed } from "../../content/seed-types";
import { subjects } from "../../content/subjects";

const NS = "dataquest-seed-v1";
export function seedId(...parts: string[]): string {
  const h = createHash("sha1").update(NS + ":" + parts.join(":")).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const x = h.subarray(0, 16).toString("hex");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`;
}

const q = (v: unknown): string => {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (Array.isArray(v)) return `array[${v.map(q).join(", ")}]::text[]`;
  if (typeof v === "object") return `${q(JSON.stringify(v))}::jsonb`;
  return `'${String(v).replace(/'/g, "''")}'`;
};

/** Deterministic option order, so authors can list the right answer first without it always being "A". */
function shuffle<T>(items: T[], key: string): T[] {
  return items
    .map((item, i) => ({ item, k: createHash("md5").update(key + i).digest("hex") }))
    .sort((a, b) => (a.k < b.k ? -1 : 1))
    .map((x) => x.item);
}

type Row = Record<string, unknown>;
const out: string[] = [];
function upsert(table: string, rows: Row[], conflict = "id") {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const updates = cols.filter((c) => !conflict.split(",").map((s) => s.trim()).includes(c)).map((c) => `${c} = excluded.${c}`);
  for (let i = 0; i < rows.length; i += 200) {
    const chunk = rows.slice(i, i + 200);
    out.push(
      `insert into public.${table} (${cols.join(", ")}) values\n${chunk.map((r) => `  (${cols.map((c) => q(r[c])).join(", ")})`).join(",\n")}\n` +
        `on conflict (${conflict}) do ${updates.length ? `update set ${updates.join(", ")}` : "nothing"};`,
    );
  }
}

const problems: string[] = [];
const S: Row[] = [], C: Row[] = [], M: Row[] = [], L: Row[] = [], Q: Row[] = [], O: Row[] = [], QZ: Row[] = [], QQ: Row[] = [];

function addQuestion(subject: SubjectSeed, subjectId: string, key: string, seed: QuestionSeed, lessonId: string | null, fallbackTopic: string) {
  const id = seedId("question", key);
  const type = seed.type ?? "single";
  const options = type === "true_false" ? seed.options : shuffle(seed.options, key);
  const row = {
    subject_id: subjectId,
    lesson_id: lessonId,
    topic: seed.topic ?? fallbackTopic,
    difficulty: seed.difficulty ?? "medium",
    type,
    prompt: seed.prompt,
    context: seed.context ?? null,
    code: seed.code ?? null,
    code_language: seed.codeLanguage ?? null,
    explanation: seed.explanation,
    is_published: true,
    options: options.map((o) => ({ label: o.label, is_correct: Boolean(o.correct), rationale: o.why ?? null })),
  };
  const check = questionInputSchema.safeParse(row);
  if (!check.success) problems.push(`${subject.slug} question "${seed.prompt.slice(0, 60)}": ${check.error.issues.map((i) => i.message).join("; ")}`);
  const { options: opts, ...qrow } = row;
  Q.push({ id, ...qrow });
  opts.forEach((o, i) => O.push({ id: seedId("option", key, String(i)), question_id: id, label: o.label, is_correct: o.is_correct, rationale: o.rationale, sort_order: i }));
  return id;
}

function addQuiz(row: Row, questionIds: string[]) {
  QZ.push(row);
  questionIds.forEach((qid, i) => QQ.push({ quiz_id: row.id, question_id: qid, sort_order: i, points: 1 }));
}

subjects.forEach((subject, si) => {
  const subjectId = seedId("subject", subject.slug);
  const published = subject.courses.some((c) => c.modules.some((m) => m.lessons.length));
  S.push({ id: subjectId, slug: subject.slug, name: subject.name, tagline: subject.tagline, description: subject.description, icon: subject.icon, accent: subject.accent, sort_order: si, is_published: published });
  const subjectQuestions: { id: string; course: number }[] = [];

  subject.courses.forEach((course, ci) => {
    const courseId = seedId("course", subject.slug, course.slug);
    const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);
    const minutes = course.modules.reduce((n, m) => n + m.lessons.reduce((a, l) => a + l.minutes, 0), 0);
    C.push({ id: courseId, subject_id: subjectId, slug: course.slug, title: course.title, summary: course.summary, description: course.description, level: course.level, estimated_minutes: Math.max(minutes, 1), sort_order: ci, is_pro: false, is_published: lessonCount > 0 });

    course.modules.forEach((mod, mi) => {
      const moduleId = seedId("module", subject.slug, course.slug, mod.slug);
      M.push({ id: moduleId, course_id: courseId, slug: mod.slug, title: mod.title, summary: mod.summary, sort_order: mi, is_published: mod.lessons.length > 0 });
      const moduleQuestions: string[] = [];

      mod.lessons.forEach((lesson, li) => {
        const lessonId = seedId("lesson", subject.slug, course.slug, mod.slug, lesson.slug);
        const parsed = lessonContentSchema.safeParse(lesson.content);
        if (!parsed.success) problems.push(`${subject.slug}/${lesson.slug}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
        if (lesson.quiz.length < 2) problems.push(`${subject.slug}/${lesson.slug}: a lesson needs at least 2 quiz questions`);
        L.push({ id: lessonId, module_id: moduleId, slug: lesson.slug, title: lesson.title, summary: lesson.summary, content: parsed.success ? parsed.data : lesson.content, estimated_minutes: lesson.minutes, xp_reward: lesson.xp ?? 20, sort_order: li, is_published: true });
        const ids = lesson.quiz.map((qs, qi) => addQuestion(subject, subjectId, `${subject.slug}/${course.slug}/${lesson.slug}/${qi}`, qs, lessonId, lesson.title));
        moduleQuestions.push(...ids);
        ids.forEach((id) => subjectQuestions.push({ id, course: ci }));
        addQuiz(
          { id: seedId("quiz", "topic", subject.slug, course.slug, lesson.slug), subject_id: subjectId, course_id: courseId, module_id: moduleId, lesson_id: lessonId, slug: `${subject.slug}-${course.slug}-${lesson.slug}`.slice(0, 80).replace(/-$/, ""), title: `${lesson.title}: topic quiz`, description: `Check your understanding of ${lesson.title} with instant feedback after each answer.`, kind: "topic", difficulty: "easy", time_limit_seconds: null, pass_percent: 70, feedback_mode: "instant", shuffle_questions: false, xp_reward: 15, sort_order: li, is_published: true },
          ids,
        );
      });

      const extra = (mod.chapterQuestions ?? []).map((qs, qi) => addQuestion(subject, subjectId, `${subject.slug}/${course.slug}/${mod.slug}/chapter/${qi}`, qs, null, mod.title));
      const all = [...moduleQuestions, ...extra];
      if (all.length >= 4) {
        addQuiz(
          { id: seedId("quiz", "chapter", subject.slug, course.slug, mod.slug), subject_id: subjectId, course_id: courseId, module_id: moduleId, lesson_id: null, slug: `${subject.slug}-${course.slug}-${mod.slug}-test`.slice(0, 80).replace(/-$/, ""), title: `${mod.title}: chapter test`, description: `A ${all.length}-question test covering every lesson in ${mod.title}. Feedback and explanations are shown when you submit.`, kind: "chapter", difficulty: "medium", time_limit_seconds: null, pass_percent: 70, feedback_mode: "end", shuffle_questions: true, xp_reward: 40, sort_order: 100 + mi, is_published: true },
          all,
        );
      }
    });
  });

  // Final assessment: an even spread across courses plus any final-only questions, timed at 75s a question.
  const finals = (subject.finalQuestions ?? []).map((qs, qi) => addQuestion(subject, subjectId, `${subject.slug}/final/${qi}`, qs, null, `${subject.name} review`));
  const perCourse = new Map<number, string[]>();
  subjectQuestions.forEach(({ id, course }) => perCourse.set(course, [...(perCourse.get(course) ?? []), id]));
  const picked: string[] = [...finals];
  const pools = [...perCourse.values()].map((ids) => shuffle(ids, subject.slug + "final"));
  for (let round = 0; picked.length < 25 && pools.some((p) => p.length); round++) {
    for (const pool of pools) if (pool.length && picked.length < 25) picked.push(pool.shift()!);
  }
  if (picked.length >= 8) {
    addQuiz(
      { id: seedId("quiz", "final", subject.slug), subject_id: subjectId, course_id: null, module_id: null, lesson_id: null, slug: `${subject.slug}-final-assessment`, title: `${subject.name}: final assessment`, description: `A timed ${picked.length}-question assessment drawn from every level of ${subject.name}. Pass with 70% or more.`, kind: "final", difficulty: "hard", time_limit_seconds: picked.length * 75, pass_percent: 70, feedback_mode: "end", shuffle_questions: true, xp_reward: 150, sort_order: 1000, is_published: true },
      picked,
    );
  }
});

// Practice challenges ---------------------------------------------------------------------------
const diff = (d: string) => d.toLowerCase();
const CH: Row[] = [];
const sid = (slug: string) => seedId("subject", slug);
sqlChallenges.forEach((c, i) => CH.push({ id: seedId("challenge", "sql", c.slug), subject_id: sid("sql"), engine: "sql", slug: c.slug, title: c.title, difficulty: diff(c.difficulty), topics: c.topics, xp_reward: SQL_XP[c.difficulty], payload: c, sort_order: i, is_published: true }));
sheetChallenges.forEach((c, i) => CH.push({ id: seedId("challenge", "excel", c.slug), subject_id: sid("excel"), engine: "excel", slug: c.slug, title: c.title, difficulty: diff(c.difficulty), topics: c.topics, xp_reward: SHEET_XP[c.difficulty], payload: c, sort_order: i, is_published: true }));
pythonChallenges.forEach((c, i) => CH.push({ id: seedId("challenge", "python", c.slug), subject_id: sid("python"), engine: "python", slug: c.slug, title: c.title, difficulty: diff(c.difficulty), topics: c.topics, xp_reward: PY_XP[c.difficulty], payload: c, sort_order: i, is_published: true }));
powerbiExercises.forEach((c, i) => CH.push({ id: seedId("challenge", "powerbi", c.slug), subject_id: sid("power-bi"), engine: "powerbi", slug: c.slug, title: c.title, difficulty: diff(c.difficulty), topics: [c.category], xp_reward: PBI_XP[c.difficulty], payload: c, sort_order: i, is_published: true }));

// Resources: the generated practice datasets ---------------------------------------------------------
const R: Row[] = [];
const SUBJECT_FOR_DATASET: Record<string, string> = { "retail-sales": "sql", "hr-employees": "sql" };
datasets.forEach((d) =>
  d.files.forEach((f) =>
    R.push({ id: seedId("resource", d.slug, f.file), subject_id: SUBJECT_FOR_DATASET[d.slug] ? sid(SUBJECT_FOR_DATASET[d.slug]) : null, slug: `${d.slug}-${f.file.replace(/\.csv$/, "").replace(/_/g, "-")}`.slice(0, 80), title: `${d.name}: ${f.label}`, description: d.summary, kind: "dataset", storage_path: null, url: `/datasets/${f.file}`, file_type: "csv", size_bytes: null, meta: { dataset: d.slug, columns: f.columns }, is_published: true }),
  ),
);

const AC = achievements.map((a, i) => ({ id: seedId("achievement", a.slug), slug: a.slug, name: a.name, description: a.description, icon: a.icon, metric: a.metric, threshold: a.threshold, xp_reward: a.xp, sort_order: i }));

if (problems.length) {
  console.error(`Seed content has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

out.unshift("-- GENERATED by scripts/seed/build-seed.ts from content/. Do not edit by hand.\n-- Run `npm run seed:build` after changing seed content.\n\nbegin;\n");
upsert("subjects", S);
upsert("courses", C);
upsert("modules", M);
upsert("lessons", L);
upsert("questions", Q);
upsert("question_options", O);
upsert("quizzes", QZ);
upsert("quiz_questions", QQ, "quiz_id, question_id");
upsert("challenges", CH);
upsert("resources", R);
upsert("achievements", AC);
out.push("\ncommit;\n");

const sql = out.join("\n\n");
const target = join(__dirname, "../../supabase/seed.sql");
if (process.argv.includes("--check")) {
  const current = readFileSync(target, "utf8");
  if (current !== sql) {
    console.error("supabase/seed.sql is out of date. Run `npm run seed:build` and commit the result.");
    process.exit(1);
  }
  console.log("seed.sql is up to date.");
} else {
  writeFileSync(target, sql);
}
const lessonsN = L.length;
console.log(`Seed: ${S.length} subjects, ${C.length} courses, ${M.length} modules, ${lessonsN} lessons, ${Q.length} questions, ${QZ.length} quizzes, ${CH.length} challenges, ${R.length} resources, ${AC.length} achievements.`);
