"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getViewer } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Deletes one of the learner's own mentor conversations (RLS limits it to their rows). */
export async function deleteConversation(id: string): Promise<{ ok: boolean }> {
  if (!z.string().uuid().safeParse(id).success || !(await getViewer())) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.from("ai_conversations").delete().eq("id", id);
  revalidatePath("/mentor");
  return { ok: !error };
}
