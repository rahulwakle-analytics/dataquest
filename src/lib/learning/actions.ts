"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getViewer } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const uuid = z.string().uuid();

/** Maps database exceptions to messages that are safe to show; anything unexpected becomes generic. */
export async function safeError(message: string | undefined): Promise<string> {
  const known = ["Sign in required", "Account suspended", "not found", "topic quiz", "already been submitted", "Time is up", "Choose one answer", "Too many submissions", "no questions", "Daily limit"];
  if (message && known.some((k) => message.includes(k))) return message;
  return "Something went wrong. Please try again.";
}

export async function trackLessonVisit(lessonId: string): Promise<void> {
  if (!uuid.safeParse(lessonId).success || !(await getViewer())) return;
  const supabase = await createClient();
  await supabase.rpc("track_lesson_visit", { p_lesson_id: lessonId });
}

export async function completeLesson(lessonId: string, path: string): Promise<ActionResult<{ xp: number; courseCompleted: boolean }>> {
  if (!uuid.safeParse(lessonId).success) return { ok: false, error: "Invalid lesson" };
  if (!(await getViewer())) return { ok: false, error: "Sign in to save your progress." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("complete_lesson", { p_lesson_id: lessonId });
  if (error) return { ok: false, error: await safeError(error.message) };
  revalidatePath(path);
  const d = data as { xp_awarded: number; course_completed: boolean };
  return { ok: true, data: { xp: d.xp_awarded, courseCompleted: d.course_completed } };
}

const bookmarkSchema = z.object({
  entityType: z.enum(["lesson", "question", "challenge"]),
  entityId: uuid,
  list: z.enum(["bookmark", "revision"]),
  on: z.boolean(),
});

export async function setBookmark(input: z.infer<typeof bookmarkSchema>): Promise<ActionResult> {
  const parsed = bookmarkSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid request" };
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Sign in to save bookmarks." };
  const supabase = await createClient();
  const { entityType, entityId, list, on } = parsed.data;
  const { error } = on
    ? await supabase.from("bookmarks").upsert({ user_id: viewer.id, entity_type: entityType, entity_id: entityId, list }, { onConflict: "user_id,list,entity_type,entity_id", ignoreDuplicates: true })
    : await supabase.from("bookmarks").delete().match({ user_id: viewer.id, entity_type: entityType, entity_id: entityId, list });
  if (error) return { ok: false, error: "Could not update your list. Please try again." };
  revalidatePath("/my-learning");
  return { ok: true };
}

export async function enrollInCourse(courseId: string, path: string): Promise<ActionResult> {
  if (!uuid.safeParse(courseId).success) return { ok: false, error: "Invalid course" };
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Sign in to enrol." };
  const supabase = await createClient();
  const { error } = await supabase.from("enrollments").upsert({ user_id: viewer.id, course_id: courseId }, { onConflict: "user_id,course_id", ignoreDuplicates: true });
  if (error) return { ok: false, error: "Could not enrol you. Please try again." };
  revalidatePath(path);
  return { ok: true };
}
