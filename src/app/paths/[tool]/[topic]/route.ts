import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/** Old /paths/<tool>/<topic> lesson URLs now live under /courses. Find the lesson and redirect permanently. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ tool: string; topic: string }> }) {
  const { tool, topic } = await params;
  const fallback = new URL(`/courses/${encodeURIComponent(tool)}`, request.url);
  if (!isSupabaseConfigured || !/^[a-z0-9-]+$/.test(tool) || !/^[a-z0-9-]+$/.test(topic)) return NextResponse.redirect(fallback, 308);
  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select("slug, modules!inner(courses!inner(slug, subjects!inner(slug)))")
    .eq("slug", topic)
    .eq("modules.courses.subjects.slug", tool)
    .eq("is_published", true)
    .limit(1)
    .maybeSingle();
  if (!data) return NextResponse.redirect(fallback, 307);
  const course = (data.modules as unknown as { courses: { slug: string } }).courses.slug;
  const hash = request.nextUrl.hash;
  return NextResponse.redirect(new URL(`/courses/${tool}/${course}/${topic}${hash}`, request.url), 308);
}
