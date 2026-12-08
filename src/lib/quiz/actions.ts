"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { safeError, type ActionResult } from "@/lib/learning/actions";
import { createClient } from "@/lib/supabase/server";
import type { AttemptSession, QuestionFeedback } from "./types";

const uuid = z.string().uuid();

export async function startAttempt(quizId: string, forceNew = false): Promise<ActionResult<AttemptSession>> {
  if (!uuid.safeParse(quizId).success) return { ok: false, error: "Invalid quiz" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("start_quiz_attempt", { p_quiz_id: quizId, p_force_new: forceNew });
  if (error) return { ok: false, error: await safeError(error.message) };
  return { ok: true, data: data as unknown as AttemptSession };
}

const answerSchema = z.object({ attemptId: uuid, questionId: uuid, optionIds: z.array(uuid).max(6) });

export async function saveAnswer(input: z.infer<typeof answerSchema>): Promise<ActionResult<QuestionFeedback | { saved: true; locked: false }>> {
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid answer" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("answer_question", { p_attempt_id: parsed.data.attemptId, p_question_id: parsed.data.questionId, p_option_ids: parsed.data.optionIds });
  if (error) return { ok: false, error: await safeError(error.message) };
  return { ok: true, data: data as never };
}

export async function submitAttempt(attemptId: string): Promise<ActionResult<{ attemptId: string }>> {
  if (!uuid.safeParse(attemptId).success) return { ok: false, error: "Invalid attempt" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_quiz_attempt", { p_attempt_id: attemptId });
  if (error) return { ok: false, error: await safeError(error.message) };
  revalidatePath("/", "layout");
  return { ok: true, data: { attemptId } };
}
