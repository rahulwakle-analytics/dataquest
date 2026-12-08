/**
 * Authoring format for seed content. Files under content/subjects are compiled by
 * scripts/seed/build-seed.ts into supabase/seed.sql. After seeding, the database is the source of
 * truth and the admin CMS edits it; these files exist so a fresh environment starts with real
 * curriculum and so content changes can be reviewed in pull requests.
 */
import type { LessonContentInput, QuestionType, SkillLevel } from "@/lib/content/schema";

export type OptionSeed = { label: string; correct?: boolean; why?: string };

export type QuestionSeed = {
  type?: QuestionType;
  /** Defaults to the lesson title. Used for weak-topic analysis. */
  topic?: string;
  difficulty?: "easy" | "medium" | "hard";
  prompt: string;
  context?: string;
  code?: string;
  codeLanguage?: string;
  options: OptionSeed[];
  explanation: string;
};

export type LessonSeed = {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  xp?: number;
  content: LessonContentInput;
  /** Topic quiz for this lesson (instant feedback). Also feeds the chapter test and final assessment. */
  quiz: QuestionSeed[];
};

export type ModuleSeed = {
  slug: string;
  title: string;
  summary: string;
  lessons: LessonSeed[];
  /** Extra questions that only appear in this module's chapter test. */
  chapterQuestions?: QuestionSeed[];
};

export type CourseSeed = {
  slug: string;
  title: string;
  level: SkillLevel;
  summary: string;
  description: string;
  modules: ModuleSeed[];
};

export type SubjectSeed = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  courses: CourseSeed[];
  /** Questions that only appear in the subject's final assessment. */
  finalQuestions?: QuestionSeed[];
};

/** Shorthand for a true/false question. */
export function tf(prompt: string, answer: boolean, explanation: string, extra: Partial<QuestionSeed> = {}): QuestionSeed {
  return {
    type: "true_false",
    prompt,
    options: [
      { label: "True", correct: answer },
      { label: "False", correct: !answer },
    ],
    explanation,
    ...extra,
  };
}

/** Shorthand for a single-answer question; the first option is correct unless `answer` is given. */
export function mc(
  prompt: string,
  options: (string | OptionSeed)[],
  explanation: string,
  extra: Partial<QuestionSeed> & { answer?: number } = {},
): QuestionSeed {
  const { answer = 0, ...rest } = extra;
  return {
    type: "single",
    prompt,
    options: options.map((o, i) => (typeof o === "string" ? { label: o, correct: i === answer } : { ...o, correct: o.correct ?? i === answer })),
    explanation,
    ...rest,
  };
}

/** Shorthand for a multiple-select question. Each option is [label, isCorrect]. */
export function ms(prompt: string, options: [string, boolean][], explanation: string, extra: Partial<QuestionSeed> = {}): QuestionSeed {
  return { type: "multiple", prompt, options: options.map(([label, correct]) => ({ label, correct })), explanation, ...extra };
}
