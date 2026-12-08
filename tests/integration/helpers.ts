import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const URL = process.env.SUPABASE_TEST_URL ?? "http://127.0.0.1:54321";
export const ANON = process.env.SUPABASE_TEST_ANON_KEY ?? "";
export const SERVICE = process.env.SUPABASE_TEST_SERVICE_KEY ?? "";
export const enabled = Boolean(ANON && SERVICE);

export const admin = () => createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
export const anon = () => createClient(URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } });

/** Creates a confirmed user and returns a client signed in as them. */
export async function newLearner(role: "learner" | "editor" | "admin" = "learner"): Promise<{ client: SupabaseClient; id: string; email: string }> {
  const email = `t${Date.now()}${Math.random().toString(36).slice(2, 8)}@example.test`;
  const password = "Test-password-123";
  const a = admin();
  const { data, error } = await a.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { display_name: "Test Learner" } });
  if (error) throw error;
  if (role !== "learner") await a.from("profiles").update({ role }).eq("id", data.user.id);
  const client = anon();
  const { error: e2 } = await client.auth.signInWithPassword({ email, password });
  if (e2) throw e2;
  return { client, id: data.user.id, email };
}
