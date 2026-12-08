"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getViewer, isStaffRole } from "@/lib/auth/session";
import { lessonContentSchema, levelSchema, questionInputSchema, slugSchema } from "@/lib/content/schema";
import { createClient } from "@/lib/supabase/server";

export type AdminResult = { ok: boolean; error?: string; message?: string; id?: string };

/**
 * Every admin action re-checks the caller's role here, and the database enforces it again through
 * RLS (staff-only write policies). Writes use the caller's own session, never the service role, so a
 * bug here cannot exceed the caller's database permissions.
 */
async function staff(adminOnly = false) {
  const viewer = await getViewer();
  if (!viewer || viewer.profile.is_suspended || !isStaffRole(viewer.profile.role)) throw new Error("forbidden");
  if (adminOnly && viewer.profile.role !== "admin") throw new Error("forbidden");
  return { viewer, supabase: await createClient() };
}

async function audit(supabase: Awaited<ReturnType<typeof createClient>>, action: string, entityType: string, entityId: string, details: Record<string, unknown> = {}) {
  await supabase.rpc("write_audit_log", { p_action: action, p_entity_type: entityType, p_entity_id: entityId, p_details: details as never });
}

const fail = (error: string): AdminResult => ({ ok: false, error });
const guard = async <T,>(fn: () => Promise<T>): Promise<T | AdminResult> => {
  try {
    return await fn();
  } catch (e) {
    if ((e as Error).message === "forbidden") return fail("You don't have permission to do that.");
    console.error("admin action failed", (e as Error).message);
    return fail("Something went wrong. Nothing was changed.");
  }
};

// ---------------------------------------------------------------------------------------------
// Publishing
// ---------------------------------------------------------------------------------------------

const PUBLISHABLE = ["subjects", "courses", "modules", "lessons", "quizzes", "questions", "challenges", "resources", "announcements"] as const;
const publishSchema = z.object({ table: z.enum(PUBLISHABLE), id: z.string().uuid(), published: z.boolean() });

export async function setPublished(table: string, id: string, published: boolean): Promise<AdminResult> {
  return guard(async () => {
    const p = publishSchema.safeParse({ table, id, published });
    if (!p.success) return fail("Invalid request.");
    const { supabase } = await staff();
    const { error } = await supabase.from(p.data.table).update({ is_published: p.data.published }).eq("id", p.data.id);
    if (error) return fail("Could not update publishing status.");
    await audit(supabase, p.data.published ? "content.publish" : "content.unpublish", p.data.table, p.data.id);
    revalidatePath("/admin", "layout");
    revalidatePath("/courses", "layout");
    return { ok: true, message: p.data.published ? "Published." : "Unpublished." };
  });
}

// ---------------------------------------------------------------------------------------------
// Courses, modules and lessons
// ---------------------------------------------------------------------------------------------

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const issues = (e: z.ZodError) => e.issues.map((i) => `${i.path.join(".") || "form"}: ${i.message}`).join("; ");

const courseSchema = z.object({
  subject_id: z.string().uuid(),
  slug: slugSchema,
  title: z.string().min(3).max(120),
  summary: z.string().min(3).max(300),
  description: z.string().min(3).max(4000),
  level: levelSchema,
});

export async function createCourse(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const p = courseSchema.safeParse({ subject_id: str(f, "subject_id"), slug: str(f, "slug"), title: str(f, "title"), summary: str(f, "summary"), description: str(f, "description") || str(f, "summary"), level: str(f, "level") });
    if (!p.success) return fail(issues(p.error));
    const { supabase } = await staff();
    const { data, error } = await supabase.from("courses").insert({ ...p.data, estimated_minutes: 1, sort_order: 50, is_published: false }).select("id").single();
    if (error) return fail(error.code === "23505" ? "A course with that slug already exists in this subject." : "Could not create the course.");
    await audit(supabase, "course.create", "courses", data.id, { title: p.data.title });
    revalidatePath("/admin/content");
    return { ok: true, message: "Course created as a draft.", id: data.id };
  });
}

const moduleSchema = z.object({ course_id: z.string().uuid(), slug: slugSchema, title: z.string().min(3).max(120), summary: z.string().min(3).max(300) });

export async function createModule(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const p = moduleSchema.safeParse({ course_id: str(f, "course_id"), slug: str(f, "slug"), title: str(f, "title"), summary: str(f, "summary") });
    if (!p.success) return fail(issues(p.error));
    const { supabase } = await staff();
    const { count } = await supabase.from("modules").select("id", { count: "exact", head: true }).eq("course_id", p.data.course_id);
    const { data, error } = await supabase.from("modules").insert({ ...p.data, sort_order: count ?? 0, is_published: false }).select("id").single();
    if (error) return fail(error.code === "23505" ? "A module with that slug already exists in this course." : "Could not create the module.");
    await audit(supabase, "module.create", "modules", data.id, { title: p.data.title });
    revalidatePath("/admin/content");
    return { ok: true, message: "Module created as a draft.", id: data.id };
  });
}

const lessonMetaSchema = z.object({
  slug: slugSchema,
  title: z.string().min(3).max(120),
  summary: z.string().min(3).max(300),
  estimated_minutes: z.coerce.number().int().min(1).max(240),
  xp_reward: z.coerce.number().int().min(0).max(200),
});

export async function createLesson(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const moduleId = z.string().uuid().safeParse(str(f, "module_id"));
    const p = lessonMetaSchema.safeParse({ slug: str(f, "slug"), title: str(f, "title"), summary: str(f, "summary"), estimated_minutes: str(f, "estimated_minutes") || 10, xp_reward: 20 });
    if (!moduleId.success || !p.success) return fail(p.success ? "Choose a module." : issues(p.error));
    const { supabase } = await staff();
    const content = lessonContentSchema.parse({ objectives: [`Explain ${p.data.title}`], explanation: [p.data.summary] });
    const { count } = await supabase.from("lessons").select("id", { count: "exact", head: true }).eq("module_id", moduleId.data);
    const { data, error } = await supabase.from("lessons").insert({ ...p.data, module_id: moduleId.data, content: content as never, sort_order: count ?? 0, is_published: false }).select("id").single();
    if (error) return fail(error.code === "23505" ? "A lesson with that slug already exists in this module." : "Could not create the lesson.");
    await audit(supabase, "lesson.create", "lessons", data.id, { title: p.data.title });
    revalidatePath("/admin/content");
    return { ok: true, message: "Lesson created as a draft. Add its content next.", id: data.id };
  });
}

export async function updateLesson(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const id = z.string().uuid().safeParse(str(f, "id"));
    const p = lessonMetaSchema.safeParse({ slug: str(f, "slug"), title: str(f, "title"), summary: str(f, "summary"), estimated_minutes: str(f, "estimated_minutes"), xp_reward: str(f, "xp_reward") });
    if (!id.success) return fail("Invalid lesson.");
    if (!p.success) return fail(issues(p.error));
    let raw: unknown;
    try {
      raw = JSON.parse(str(f, "content"));
    } catch {
      return fail("Lesson content is not valid JSON.");
    }
    const content = lessonContentSchema.safeParse(raw);
    if (!content.success) return fail(`Lesson content: ${issues(content.error)}`);
    const { supabase } = await staff();
    const { error } = await supabase.from("lessons").update({ ...p.data, content: content.data as never }).eq("id", id.data);
    if (error) return fail(error.code === "23505" ? "Another lesson in this module already uses that slug." : "Could not save the lesson.");
    await audit(supabase, "lesson.update", "lessons", id.data, { title: p.data.title });
    revalidatePath("/admin", "layout");
    revalidatePath("/courses", "layout");
    return { ok: true, message: "Lesson saved." };
  });
}

// ---------------------------------------------------------------------------------------------
// Questions and quizzes
// ---------------------------------------------------------------------------------------------

export async function saveQuestion(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const id = str(f, "id") || null;
    if (id && !z.string().uuid().safeParse(id).success) return fail("Invalid question.");
    const labels = f.getAll("option_label").map((v) => String(v).trim());
    const rationales = f.getAll("option_rationale").map((v) => String(v).trim());
    const correct = new Set(f.getAll("option_correct").map(String));
    const options = labels.map((label, i) => ({ label, is_correct: correct.has(String(i)), rationale: rationales[i] || null })).filter((o) => o.label);
    const p = questionInputSchema.safeParse({
      subject_id: str(f, "subject_id"),
      lesson_id: str(f, "lesson_id") || null,
      topic: str(f, "topic"),
      difficulty: str(f, "difficulty"),
      type: str(f, "type"),
      prompt: str(f, "prompt"),
      context: str(f, "context") || null,
      code: String(f.get("code") ?? "").replace(/\s+$/, "") || null,
      code_language: str(f, "code_language") || null,
      explanation: str(f, "explanation"),
      is_published: f.get("is_published") === "on",
      options,
    });
    if (!p.success) return fail(issues(p.error));
    const { supabase } = await staff();
    const { options: opts, ...q } = p.data;
    let qid = id;
    if (qid) {
      const { error } = await supabase.from("questions").update(q).eq("id", qid);
      if (error) return fail("Could not save the question.");
      // Earlier submitted answers reference option ids, so options are updated in place where possible.
      const { data: existing } = await supabase.from("question_options").select("id").eq("question_id", qid).order("sort_order");
      const keep = existing ?? [];
      for (let i = 0; i < opts.length; i++) {
        if (keep[i]) await supabase.from("question_options").update({ ...opts[i], sort_order: i }).eq("id", keep[i].id);
        else await supabase.from("question_options").insert({ ...opts[i], question_id: qid, sort_order: i });
      }
      if (keep.length > opts.length) {
        const extra = keep.slice(opts.length).map((o) => o.id);
        const { error: delErr } = await supabase.from("question_options").delete().in("id", extra);
        if (delErr) return fail("Saved, but options that learners have already answered can't be removed. Mark them incorrect instead.");
      }
    } else {
      const { data, error } = await supabase.from("questions").insert(q).select("id").single();
      if (error || !data) return fail("Could not create the question.");
      qid = data.id;
      await supabase.from("question_options").insert(opts.map((o, i) => ({ ...o, question_id: qid!, sort_order: i })));
      // A question tied to a lesson joins that lesson's topic quiz automatically.
      if (q.lesson_id) {
        const { data: quiz } = await supabase.from("quizzes").select("id").eq("lesson_id", q.lesson_id).eq("kind", "topic").maybeSingle();
        if (quiz) {
          const { count } = await supabase.from("quiz_questions").select("question_id", { count: "exact", head: true }).eq("quiz_id", quiz.id);
          await supabase.from("quiz_questions").insert({ quiz_id: quiz.id, question_id: qid, sort_order: count ?? 0 });
        }
      }
    }
    await audit(supabase, id ? "question.update" : "question.create", "questions", qid!, { type: q.type, topic: q.topic });
    revalidatePath("/admin/questions");
    return { ok: true, message: id ? "Question saved." : "Question created.", id: qid! };
  });
}

const quizSettingsSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(3).max(160),
  pass_percent: z.coerce.number().int().min(1).max(100),
  time_limit_minutes: z.coerce.number().int().min(0).max(240),
  feedback_mode: z.enum(["instant", "end"]),
  shuffle_questions: z.boolean(),
  xp_reward: z.coerce.number().int().min(0).max(500),
});

export async function updateQuizSettings(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const p = quizSettingsSchema.safeParse({
      id: str(f, "id"),
      title: str(f, "title"),
      pass_percent: str(f, "pass_percent"),
      time_limit_minutes: str(f, "time_limit_minutes") || 0,
      feedback_mode: str(f, "feedback_mode"),
      shuffle_questions: f.get("shuffle_questions") === "on",
      xp_reward: str(f, "xp_reward"),
    });
    if (!p.success) return fail(issues(p.error));
    const { supabase } = await staff();
    const { id, time_limit_minutes, ...rest } = p.data;
    const { error } = await supabase.from("quizzes").update({ ...rest, time_limit_seconds: time_limit_minutes ? time_limit_minutes * 60 : null }).eq("id", id);
    if (error) return fail("Could not save quiz settings.");
    await audit(supabase, "quiz.update", "quizzes", id, rest);
    revalidatePath("/admin/quizzes");
    return { ok: true, message: "Quiz settings saved." };
  });
}

// ---------------------------------------------------------------------------------------------
// Resources (dataset uploads)
// ---------------------------------------------------------------------------------------------

const UPLOAD_TYPES: Record<string, string> = { csv: "text/csv", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pdf: "application/pdf", json: "application/json", pbix: "application/octet-stream" };
const MAX_UPLOAD = 10 * 1024 * 1024;

export async function uploadResource(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const file = f.get("file");
    const meta = z
      .object({ title: z.string().min(3).max(160), description: z.string().max(1000), subject_id: z.string().uuid().nullable(), slug: slugSchema })
      .safeParse({ title: str(f, "title"), description: str(f, "description"), subject_id: str(f, "subject_id") || null, slug: str(f, "slug") });
    if (!meta.success) return fail(issues(meta.error));
    if (!(file instanceof File) || file.size === 0) return fail("Choose a file to upload.");
    if (file.size > MAX_UPLOAD) return fail("Files must be 10 MB or smaller.");
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!UPLOAD_TYPES[ext]) return fail("Upload a CSV, XLSX, PDF, JSON or PBIX file.");
    const { supabase } = await staff();
    const path = `${meta.data.slug}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("resources").upload(path, file, { contentType: UPLOAD_TYPES[ext], upsert: false });
    if (upErr) return fail("Upload failed. Try again.");
    const { data, error } = await supabase
      .from("resources")
      .insert({ ...meta.data, kind: "dataset", storage_path: path, url: null, file_type: ext, size_bytes: file.size, is_published: false })
      .select("id")
      .single();
    if (error) {
      await supabase.storage.from("resources").remove([path]);
      return fail(error.code === "23505" ? "A resource with that slug already exists." : "Could not save the resource.");
    }
    await audit(supabase, "resource.upload", "resources", data.id, { file: file.name, size: file.size });
    revalidatePath("/admin/resources");
    return { ok: true, message: "Uploaded as a draft. Publish it when ready.", id: data.id };
  });
}

// ---------------------------------------------------------------------------------------------
// Users and announcements
// ---------------------------------------------------------------------------------------------

export async function updateUser(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const p = z
      .object({ id: z.string().uuid(), role: z.enum(["learner", "editor", "admin"]), suspended: z.boolean() })
      .safeParse({ id: str(f, "id"), role: str(f, "role"), suspended: f.get("suspended") === "on" });
    if (!p.success) return fail("Invalid request.");
    const { supabase } = await staff(true);
    const { error } = await supabase.rpc("admin_update_user", { p_user_id: p.data.id, p_role: p.data.role, p_suspended: p.data.suspended });
    if (error) return fail(error.message.includes("own admin") ? "You can't remove your own admin access or suspend yourself." : "Could not update the user.");
    revalidatePath("/admin/users");
    return { ok: true, message: "User updated." };
  });
}

export async function createAnnouncement(_: AdminResult | null, f: FormData): Promise<AdminResult> {
  return guard(async () => {
    const p = z
      .object({ title: z.string().min(3).max(120), body: z.string().min(3).max(2000), href: z.string().regex(/^\/[a-z0-9\-/#?=&]*$/i, "Link must be a path on this site, like /courses").nullable(), ends_at: z.string().nullable() })
      .safeParse({ title: str(f, "title"), body: str(f, "body"), href: str(f, "href") || null, ends_at: str(f, "ends_at") || null });
    if (!p.success) return fail(issues(p.error));
    const { supabase } = await staff();
    const { data, error } = await supabase
      .from("announcements")
      .insert({ ...p.data, ends_at: p.data.ends_at ? new Date(p.data.ends_at).toISOString() : null, is_published: f.get("is_published") === "on" })
      .select("id")
      .single();
    if (error) return fail("Could not create the announcement.");
    await audit(supabase, "announcement.create", "announcements", data.id, { title: p.data.title });
    revalidatePath("/admin/announcements");
    revalidatePath("/home");
    return { ok: true, message: "Announcement saved." };
  });
}
