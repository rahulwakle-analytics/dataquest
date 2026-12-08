import { cache } from "react";
import {
  LEVELS,
  listSubjects,
  type SubjectSummary,
} from "@/lib/catalog/queries";
import {
  lessonContentSchema,
  type LessonContent,
  type SkillLevel,
} from "@/lib/content/schema";
import { createClient } from "@/lib/supabase/server";

/**
 * Study material is compiled from published lesson content, so it always matches the
 * lessons and updates when an editor changes a lesson. Nothing here is written by hand.
 */
export type StudyLesson = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  href: string;
  keyPoints: string[];
  keyTerms: LessonContent["keyTerms"];
  syntax: { code: string; language: string } | null;
  mistakes: LessonContent["mistakes"];
};
export type StudyModule = { id: string; title: string; lessons: StudyLesson[] };
export type StudyCourse = {
  id: string;
  slug: string;
  title: string;
  level: SkillLevel;
  modules: StudyModule[];
};
export type StudyGuide = { subject: SubjectSummary; courses: StudyCourse[] };

type Row = {
  id: string;
  slug: string;
  title: string;
  level: SkillLevel;
  sort_order: number;
  modules: {
    id: string;
    title: string;
    sort_order: number;
    is_published: boolean;
    lessons: {
      id: string;
      slug: string;
      title: string;
      summary: string;
      estimated_minutes: number;
      sort_order: number;
      is_published: boolean;
      content: unknown;
    }[];
  }[];
};

export const getStudyGuide = cache(
  async (subjectSlug: string): Promise<StudyGuide | null> => {
    const subject = (await listSubjects()).find((s) => s.slug === subjectSlug);
    if (!subject) return null;
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("courses")
      .select(
        "id, slug, title, level, sort_order, modules(id, title, sort_order, is_published, lessons(id, slug, title, summary, estimated_minutes, sort_order, is_published, content))",
      )
      .eq("subject_id", subject.id)
      .eq("is_published", true);
    if (error) throw new Error("Could not load study material");

    const courses = ((data ?? []) as unknown as Row[])
      .sort(
        (a, b) =>
          LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) ||
          a.sort_order - b.sort_order,
      )
      .map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        level: c.level,
        modules: c.modules
          .filter((m) => m.is_published)
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((m) => ({
            id: m.id,
            title: m.title,
            lessons: m.lessons
              .filter((l) => l.is_published)
              .sort((a, b) => a.sort_order - b.sort_order)
              .flatMap((l): StudyLesson[] => {
                // A lesson whose content fails validation is skipped rather than breaking the page.
                const parsed = lessonContentSchema.safeParse(l.content);
                if (!parsed.success) return [];
                const x = parsed.data;
                return [
                  {
                    id: l.id,
                    slug: l.slug,
                    title: l.title,
                    summary: l.summary,
                    minutes: l.estimated_minutes,
                    href: `/courses/${subject.slug}/${c.slug}/${l.slug}`,
                    keyPoints: keyPoints(x, l.summary),
                    keyTerms: x.keyTerms,
                    syntax: x.syntax
                      ? {
                          code: x.syntax,
                          language: x.syntaxLanguage ?? x.language,
                        }
                      : null,
                    mistakes: x.mistakes,
                  },
                ];
              }),
          }))
          .filter((m) => m.lessons.length > 0),
      }))
      .filter((c) => c.modules.length > 0);

    return { subject, courses };
  },
);

/** Summary bullets, minus any that only repeat the one-line summary; older lessons fall back to their objectives. */
function keyPoints(x: LessonContent, summary: string) {
  const same = (p: string) => p.trim().toLowerCase() === summary.trim().toLowerCase();
  const points = x.summary.filter((p) => !same(p));
  return points.length ? points : x.objectives.filter((p) => !same(p));
}

export type GlossaryEntry = {
  term: string;
  definition: string;
  lessonTitle: string;
  href: string;
};

/** Every key term in the guide, de-duplicated by name (first definition wins) and sorted A to Z. */
export function glossary(courses: StudyCourse[]): GlossaryEntry[] {
  const seen = new Map<string, GlossaryEntry>();
  for (const c of courses)
    for (const m of c.modules)
      for (const l of m.lessons)
        for (const k of l.keyTerms) {
          const key = k.term.trim().toLowerCase();
          if (key && !seen.has(key))
            seen.set(key, {
              term: k.term.trim(),
              definition: k.definition,
              lessonTitle: l.title,
              href: l.href,
            });
        }
  return [...seen.values()].sort((a, b) =>
    a.term.localeCompare(b.term, "en", { sensitivity: "base" }),
  );
}

export function lessonsOf(courses: StudyCourse[]) {
  return courses.flatMap((c) => c.modules.flatMap((m) => m.lessons));
}
