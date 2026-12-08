import type { MetadataRoute } from "next";
import { datasets } from "@/content/datasets";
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
  const urls = new Set<string>(["/courses", "/quizzes", "/study"]);
  for (const l of data ?? []) {
    const c = (l.modules as unknown as { courses: { slug: string; subjects: { slug: string } } }).courses;
    urls.add(`/courses/${c.subjects.slug}`);
    urls.add(`/study/${c.subjects.slug}`);
    urls.add(`/courses/${c.subjects.slug}/${c.slug}`);
    urls.add(`/courses/${c.subjects.slug}/${c.slug}/${l.slug}`);
  }
  return [...urls].map((p) => ({ url: `${site.url}${p}`, priority: p.split("/").length > 4 ? 0.7 : 0.9 }));
}

/** Published SQL, Excel and Python challenge pages (Power BI exercises share one page). */
async function challengePages() {
  if (!isSupabaseConfigured) return [];
  const db = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
  const { data } = await db.from("challenges").select("engine, slug").eq("is_published", true).in("engine", ["sql", "excel", "python"]);
  return (data ?? []).map((c) => ({ url: `${site.url}/practice/${c.engine}/${c.slug}`, priority: 0.6 }));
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
    "/interview",
    "/pricing",
  ].map((p) => ({ url: `${site.url}${p}`, priority: p ? 0.8 : 1 }));
  const datasetPages = datasets.map((d) => ({ url: `${site.url}/datasets/${d.slug}`, priority: 0.6 }));
  return [...(await challengePages()), ...datasetPages, ...fixed, ...(await coursePages())];
}
