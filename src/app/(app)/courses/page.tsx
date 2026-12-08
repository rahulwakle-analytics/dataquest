import type { Metadata } from "next";
import { CatalogExplorer } from "@/components/catalog/catalog-explorer";
import { PageShell, PageTitle } from "@/components/page-shell";
import { getViewer } from "@/lib/auth/session";
import { getCompletedLessonIds, listSubjects } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Explore courses",
  description: "Ten structured subjects for data analysts, from Excel and SQL to statistics, Power BI and interview preparation. Every course is free.",
};

export default async function CoursesPage() {
  const [subjects, viewer] = await Promise.all([listSubjects(), getViewer()]);
  // Per-course completion for signed-in learners.
  let progress: Record<string, number> = {};
  if (viewer) {
    const supabase = await createClient();
    const [{ data: lessons }, done] = await Promise.all([
      supabase.from("lessons").select("id, modules!inner(course_id)").eq("is_published", true),
      getCompletedLessonIds(viewer.id),
    ]);
    const counts: Record<string, number> = {};
    for (const l of lessons ?? []) {
      const cid = (l.modules as unknown as { course_id: string }).course_id;
      if (done.has(l.id)) counts[cid] = (counts[cid] ?? 0) + 1;
    }
    progress = counts;
  }
  const totalLessons = subjects.reduce((n, s) => n + s.lessonCount, 0);
  const totalCourses = subjects.reduce((n, s) => n + s.courses.length, 0);
  return (
    <PageShell>
      <PageTitle
        eyebrow="Explore courses"
        title="Everything a data analyst needs to learn"
        description={`${subjects.length} subjects, ${totalCourses} courses and ${totalLessons} lessons, each with quizzes and hands-on practice. All free.`}
      />
      <CatalogExplorer subjects={subjects} completedByCourse={progress} />
    </PageShell>
  );
}
