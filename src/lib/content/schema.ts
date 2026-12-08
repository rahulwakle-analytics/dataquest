/**
 * Runtime schemas for database-backed learning content. The seed builder, the admin CMS and the
 * pages that render content all validate against these, so a malformed lesson body is caught
 * before it is written and never crashes a page.
 */
import { z } from "zod";

export const slugSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only");

export const levelSchema = z.enum(["beginner", "intermediate", "advanced"]);
export type SkillLevel = z.infer<typeof levelSchema>;
export const difficultySchema = z.enum(["easy", "medium", "hard"]);
export type Difficulty = z.infer<typeof difficultySchema>;

export const questionTypeSchema = z.enum([
  "single",
  "multiple",
  "true_false",
  "scenario",
  "output_prediction",
  "code_interpretation",
  "business_case",
]);
export type QuestionType = z.infer<typeof questionTypeSchema>;

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  single: "Single answer",
  multiple: "Select all that apply",
  true_false: "True or false",
  scenario: "Scenario",
  output_prediction: "Predict the output",
  code_interpretation: "Code interpretation",
  business_case: "Business case",
};

// ---------------------------------------------------------------------------------------------
// Lesson body
// ---------------------------------------------------------------------------------------------

const cellValue = z.union([z.number(), z.string(), z.boolean(), z.null()]);
const sheetSpecSchema = z.object({
  rows: z.array(z.array(cellValue)),
  formats: z.record(z.string(), z.enum(["money", "pct", "int", "num2"])).optional(),
  tables: z.array(z.object({ name: z.string(), ref: z.string() })).optional(),
  widths: z.record(z.string(), z.number()).optional(),
}).passthrough();

const practiceBase = {
  title: z.string(),
  prompt: z.string(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  hints: z.array(z.string()).optional(),
  hint: z.string().optional(),
  explanation: z.string().optional(),
};

/** Practice items embedded in a lesson. Formula and table items are checked by the in-browser engines. */
export const practiceItemSchema = z.union([
  z.object({ ...practiceBase, kind: z.literal("text").optional(), solution: z.string() }),
  z
    .object({
      ...practiceBase,
      kind: z.literal("formula"),
      sheet: sheetSpecSchema,
      target: z.string(),
      fill: z.string().optional(),
      solution: z.string(),
      expect: z.array(z.union([z.number(), z.string()])),
      tests: z.array(z.object({ name: z.string() }).passthrough()),
      wrong: z.array(z.string()),
    })
    .passthrough(),
  z
    .object({
      ...practiceBase,
      kind: z.literal("table"),
      dataset: z.object({}).passthrough(),
      goal: z.object({}).passthrough(),
      expectIds: z.array(z.number()),
      steps: z.array(z.string()),
    })
    .passthrough(),
]);

export const lessonContentSchema = z.object({
  objectives: z.array(z.string().min(3)).min(1).max(8),
  explanation: z.array(z.string().min(3)).min(1),
  keyTerms: z.array(z.object({ term: z.string(), definition: z.string() })).default([]),
  syntax: z.string().optional(),
  syntaxLanguage: z.string().optional(),
  steps: z.array(z.object({ title: z.string(), body: z.string() })).default([]),
  examples: z.array(z.object({ title: z.string(), code: z.string().optional(), language: z.string().optional(), note: z.string() })).default([]),
  playground: z
    .object({ title: z.string(), intro: z.string(), sheet: sheetSpecSchema, target: z.string(), fill: z.string(), initial: z.string(), tryThese: z.array(z.string()) })
    .optional(),
  scenario: z.object({ title: z.string(), body: z.string(), code: z.string().optional(), language: z.string().optional() }).optional(),
  mistakes: z.array(z.object({ mistake: z.string(), fix: z.string() })).default([]),
  practice: z.array(practiceItemSchema).default([]),
  interview: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  summary: z.array(z.string()).default([]),
  /** Language used for code blocks when an example does not set one. */
  language: z.string().default("text"),
});
export type LessonContent = z.infer<typeof lessonContentSchema>;
export type LessonContentInput = z.input<typeof lessonContentSchema>;
export type PracticeItemContent = z.infer<typeof practiceItemSchema>;

// ---------------------------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------------------------

export const questionOptionInputSchema = z.object({
  label: z.string().trim().min(1).max(1000),
  is_correct: z.boolean(),
  rationale: z.string().trim().max(1000).nullish(),
});

export const questionInputSchema = z
  .object({
    subject_id: z.string().uuid(),
    lesson_id: z.string().uuid().nullish(),
    topic: z.string().trim().min(1).max(80),
    difficulty: difficultySchema,
    type: questionTypeSchema,
    prompt: z.string().trim().min(3).max(4000),
    context: z.string().trim().max(4000).nullish(),
    code: z.string().max(4000).nullish(),
    code_language: z.string().max(20).nullish(),
    explanation: z.string().trim().min(3).max(4000),
    is_published: z.boolean(),
    options: z.array(questionOptionInputSchema).min(2).max(6),
  })
  .superRefine((q, ctx) => {
    const correct = q.options.filter((o) => o.is_correct).length;
    if (correct === 0) ctx.addIssue({ code: "custom", path: ["options"], message: "Mark at least one correct option" });
    if (q.type !== "multiple" && correct > 1)
      ctx.addIssue({ code: "custom", path: ["options"], message: "Only multiple-select questions can have more than one correct option" });
    if (q.type === "true_false" && q.options.length !== 2)
      ctx.addIssue({ code: "custom", path: ["options"], message: "True/false questions need exactly two options" });
  });
export type QuestionInput = z.infer<typeof questionInputSchema>;
