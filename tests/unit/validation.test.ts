import { describe, expect, it } from "vitest";
import { safeNext, signUpSchema } from "@/lib/auth/validation";
import { lessonContentSchema, questionInputSchema } from "@/lib/content/schema";

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/courses/sql")).toBe("/courses/sql");
    expect(safeNext("/quizzes/x?y=1")).toBe("/quizzes/x?y=1");
  });
  it("rejects open redirects", () => {
    for (const bad of ["https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)", 42, null]) expect(safeNext(bad)).toBe("/courses");
  });
});

describe("sign-up validation", () => {
  it("requires a reasonable password", () => {
    expect(signUpSchema.safeParse({ displayName: "A", email: "a@b.co", password: "short1" }).success).toBe(false);
    expect(signUpSchema.safeParse({ displayName: "A", email: "a@b.co", password: "longenough" }).success).toBe(false);
    expect(signUpSchema.safeParse({ displayName: "A", email: "a@b.co", password: "longenough1" }).success).toBe(true);
  });
  it("normalises email", () => {
    const r = signUpSchema.parse({ displayName: " Asha ", email: "  Asha@Example.COM ", password: "longenough1" });
    expect(r.email).toBe("asha@example.com");
    expect(r.displayName).toBe("Asha");
  });
});

const baseQuestion = {
  subject_id: "6f1d1f5e-1b7e-4b8e-9d55-0f6f0f9d2a11",
  topic: "Joins",
  difficulty: "easy" as const,
  type: "single" as const,
  prompt: "Which join keeps every row from the left table?",
  explanation: "LEFT JOIN keeps all left rows.",
  is_published: true,
  options: [
    { label: "LEFT JOIN", is_correct: true },
    { label: "INNER JOIN", is_correct: false },
  ],
};

describe("question validation", () => {
  it("accepts a well-formed question", () => expect(questionInputSchema.safeParse(baseQuestion).success).toBe(true));
  it("needs a correct option", () => {
    expect(questionInputSchema.safeParse({ ...baseQuestion, options: baseQuestion.options.map((o) => ({ ...o, is_correct: false })) }).success).toBe(false);
  });
  it("allows several correct options only for multiple-select", () => {
    const two = baseQuestion.options.map((o) => ({ ...o, is_correct: true }));
    expect(questionInputSchema.safeParse({ ...baseQuestion, options: two }).success).toBe(false);
    expect(questionInputSchema.safeParse({ ...baseQuestion, type: "multiple", options: two }).success).toBe(true);
  });
  it("requires exactly two options for true/false", () => {
    const three = [...baseQuestion.options, { label: "Maybe", is_correct: false }];
    expect(questionInputSchema.safeParse({ ...baseQuestion, type: "true_false", options: three }).success).toBe(false);
  });
});

describe("lesson content", () => {
  it("fills defaults and rejects empty objectives", () => {
    const ok = lessonContentSchema.parse({ objectives: ["Write a SELECT"], explanation: ["SELECT picks columns."] });
    expect(ok.keyTerms).toEqual([]);
    expect(ok.language).toBe("text");
    expect(lessonContentSchema.safeParse({ objectives: [], explanation: ["x y z"] }).success).toBe(false);
  });
});
