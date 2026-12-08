import type { MetadataRoute } from "next";
import { datasets } from "@/content/datasets";
import { sqlChallenges } from "@/content/sql-challenges";
import { sheetChallenges } from "@/content/sheet-challenges";
import { pythonChallenges } from "@/content/python-challenges";
import { site } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

export const revalidate = 3600;

/** Published course and lesson URLs from the database (anonymous read, so only public content). */
async function coursePages() {
  if (!isSupabaseConfigured) return [];
  const db = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
  const { data } = await db.from("lessons").select("slug, modules!inner(courses!inner(slug, subjects!inner(slug)))").eq("is_published", true);
  const urls = new Set<string>(["/courses", "/quizzes"]);
  for (const l of data ?? []) {
    const c = (l.modules as unknown as { courses: { slug: string; subjects: { slug: string } } }).courses;
    urls.add(`/courses/${c.subjects.slug}`);
    urls.add(`/courses/${c.subjects.slug}/${c.slug}`);
    urls.add(`/courses/${c.subjects.slug}/${c.slug}/${l.slug}`);
  }
  return [...urls].map((p) => ({ url: `${site.url}${p}`, priority: p.split("/").length > 4 ? 0.7 : 0.9 }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = [
    "",
    "/explore",
    "/roadmap",
    "/practice",
    "/practice/sql",
    "/practice/excel",
    "/practice/python",
    "/practice/powerbi",
    "/datasets",
    "/projects",
    "/career",
    "/pricing",
  ].map((p) => ({ url: `${site.url}${p}`, priority: p ? 0.8 : 1 }));
  const sqlPages = sqlChallenges.map((c) => ({ url: `${site.url}/practice/sql/${c.slug}`, priority: 0.6 }));
  const sheetPages = sheetChallenges.map((c) => ({ url: `${site.url}/practice/excel/${c.slug}`, priority: 0.6 }));
  const pythonPages = pythonChallenges.map((c) => ({ url: `${site.url}/practice/python/${c.slug}`, priority: 0.6 }));
  const datasetPages = datasets.map((d) => ({ url: `${site.url}/datasets/${d.slug}`, priority: 0.6 }));
  return [...sqlPages, ...sheetPages, ...pythonPages, ...datasetPages, ...fixed, ...(await coursePages())];
}
