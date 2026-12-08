import { test as base, expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_TEST_URL ?? "http://127.0.0.1:54321";
const service = process.env.SUPABASE_TEST_SERVICE_KEY ?? "";
export const admin = () => createClient(url, service, { auth: { persistSession: false } });

export async function createLearner(role: "learner" | "editor" | "admin" = "learner") {
  const email = `e2e${Date.now()}${Math.random().toString(36).slice(2, 7)}@example.test`;
  const password = "E2e-password-123";
  const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { display_name: "Asha Rao" } });
  if (error) throw error;
  if (role !== "learner") await admin().from("profiles").update({ role }).eq("id", data.user.id);
  return { email, password, id: data.user.id };
}

export async function signIn(page: Page, email: string, password: string, next = "/home") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));
}

/** Reads the answer key with the service role, standing in for a learner who knows the material. */
export async function correctOptionLabels(quizSlug: string) {
  const a = admin();
  const { data: quiz } = await a.from("quizzes").select("id").eq("slug", quizSlug).single();
  const { data: qq } = await a.from("quiz_questions").select("questions(prompt, question_options(label, is_correct))").eq("quiz_id", quiz!.id);
  const map = new Map<string, string[]>();
  for (const row of qq ?? []) {
    const q = row.questions as unknown as { prompt: string; question_options: { label: string; is_correct: boolean }[] };
    map.set(q.prompt, q.question_options.filter((o) => o.is_correct).map((o) => o.label));
  }
  return map;
}

export const test = base;
export { expect };
