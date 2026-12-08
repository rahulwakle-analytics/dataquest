import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Viewer = { id: string; email: string | null; profile: Profile };

/** The signed-in learner and their profile, or null. Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) return null;
  return { id: user.id, email: user.email ?? null, profile };
});

export async function requireViewer(next?: string): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  if (viewer.profile.is_suspended) redirect("/suspended");
  return viewer;
}

export const isStaffRole = (role: Profile["role"]) => role === "editor" || role === "admin";

/** Server-side authorization for the admin area. Hiding the link is never the only check. */
export async function requireStaff(): Promise<Viewer> {
  const viewer = await requireViewer("/admin");
  if (!isStaffRole(viewer.profile.role)) redirect("/courses?denied=admin");
  return viewer;
}

export async function requireAdmin(): Promise<Viewer> {
  const viewer = await requireViewer("/admin");
  if (viewer.profile.role !== "admin") redirect("/admin?denied=admin-only");
  return viewer;
}
