"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrors, type FormState } from "@/lib/auth/validation";
import { getViewer } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const tzSchema = z.string().min(1).max(64).refine((tz) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
});

/** Keeps streaks and daily goals in the learner's local day. */
export async function syncTimezone(tz: string) {
  const viewer = await getViewer();
  if (!viewer || !tzSchema.safeParse(tz).success || viewer.profile.timezone === tz) return;
  const supabase = await createClient();
  await supabase.from("profiles").update({ timezone: tz }).eq("id", viewer.id);
}

const profileSchema = z.object({
  display_name: z.string().trim().min(1, "Enter a display name").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => v || null)
    .pipe(z.string().regex(/^[a-z0-9_]{3,24}$/, "3–24 lowercase letters, numbers or underscores").nullable()),
  bio: z.string().trim().max(280, "Keep your bio under 280 characters").transform((v) => v || null),
  daily_goal_xp: z.coerce.number().int().min(10).max(1000),
  weekly_goal_lessons: z.coerce.number().int().min(1).max(50),
  leaderboard_opt_in: z.boolean(),
});

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const viewer = await getViewer();
  if (!viewer) return { error: "Sign in again to update your profile." };
  const parsed = profileSchema.safeParse({
    display_name: form.get("display_name"),
    username: form.get("username") ?? "",
    bio: form.get("bio") ?? "",
    daily_goal_xp: form.get("daily_goal_xp"),
    weekly_goal_lessons: form.get("weekly_goal_lessons"),
    leaderboard_opt_in: form.get("leaderboard_opt_in") === "on",
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", viewer.id);
  if (error) {
    if (error.code === "23505") return { fieldErrors: { username: "That username is taken" } };
    return { error: "Could not save your profile. Please try again." };
  }
  revalidatePath("/", "layout");
  return { message: "Profile saved." };
}
