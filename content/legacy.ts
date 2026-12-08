/**
 * Adapts the original Analyst Forge TypeScript curriculum (src/content) into the seed format, so the
 * 32 existing lessons, their knowledge checks and all practice challenges move into the database
 * unchanged in substance.
 */
import { lessons, tools } from "@/content";
import type { Lesson } from "@/content/types";
import type { CourseSeed, ModuleSeed, QuestionSeed } from "./seed-types";

type Grouping = { course: string; title: string; summary: string; modules: { slug: string; title: string; summary: string; topics: string[] }[] };

/** Module grouping for the original paths. Topics without a written lesson are not seeded. */
const GROUPS: Record<string, Grouping[]> = {
  excel: [
    {
      course: "excel-fundamentals",
      title: "Excel Fundamentals",
      summary: "Formulas, references, sorting, filtering and the core functions every analyst uses daily.",
      modules: [
        { slug: "cells-and-data", title: "Working with cells and data", summary: "Formulas that survive copying, and finding the rows that matter.", topics: ["formulas-and-cell-references", "sorting-and-filtering"] },
        { slug: "functions-and-tables", title: "Functions and tables", summary: "Aggregate ranges and turn them into structured tables.", topics: ["core-functions", "tables-and-formatting"] },
      ],
    },
  ],
  sql: [
    {
      course: "sql-fundamentals",
      title: "SQL Fundamentals",
      summary: "Read data from a relational database: choose columns, filter rows and sort results.",
      modules: [
        { slug: "retrieving-data", title: "Retrieving data", summary: "SELECT the columns you need and keep the rows that match.", topics: ["select", "where"] },
        { slug: "shaping-results", title: "Shaping results", summary: "Sort, de-duplicate and limit what comes back.", topics: ["order-by", "distinct", "limit"] },
      ],
    },
    {
      course: "sql-intermediate",
      title: "SQL Intermediate",
      summary: "Aggregate, join and add logic: the queries behind most business reports.",
      modules: [
        { slug: "aggregation", title: "Aggregation", summary: "Summarise rows into groups and filter the groups.", topics: ["group-by", "having"] },
        { slug: "joins", title: "Joins", summary: "Combine related tables without losing or duplicating rows.", topics: ["inner-join", "left-join"] },
        { slug: "logic-and-nesting", title: "Logic and nesting", summary: "Conditional columns and queries inside queries.", topics: ["case-when", "subqueries"] },
      ],
    },
    {
      course: "sql-advanced",
      title: "SQL Advanced",
      summary: "CTEs, window functions, ranking, dates and writing queries that stay fast.",
      modules: [
        { slug: "advanced-structure", title: "Advanced query structure", summary: "Readable multi-step queries and calculations across rows.", topics: ["ctes", "window-functions", "ranking"] },
        { slug: "dates-and-performance", title: "Dates and performance", summary: "Time-based analysis and query tuning.", topics: ["date-functions", "query-optimization"] },
      ],
    },
  ],
  "power-bi": [
    {
      course: "power-bi-fundamentals",
      title: "Power BI Fundamentals",
      summary: "Connect to data, clean it in Power Query, relate tables and build your first visuals.",
      modules: [
        { slug: "getting-data-in", title: "Getting data in", summary: "Connect to sources and shape data before it reaches the model.", topics: ["connecting-to-data", "power-query-basics"] },
        { slug: "model-and-visuals", title: "Modelling and visuals", summary: "Relate tables and choose visuals that answer questions.", topics: ["data-modelling-and-relationships", "core-visuals"] },
      ],
    },
  ],
  python: [
    {
      course: "python-fundamentals",
      title: "Python Fundamentals",
      summary: "The Python you need before pandas: data types, collections, logic and functions.",
      modules: [
        { slug: "data-in-python", title: "Data in Python", summary: "Values, types, lists and dictionaries.", topics: ["variables-and-data-types", "lists-and-dictionaries"] },
        { slug: "logic-and-reuse", title: "Logic and reuse", summary: "Branching, loops and functions you can reuse.", topics: ["control-flow", "functions"] },
      ],
    },
  ],
  tableau: [
    {
      course: "tableau-fundamentals",
      title: "Tableau Fundamentals",
      summary: "Dimensions, measures, data connections, core charts and filters.",
      modules: [
        { slug: "building-blocks", title: "Tableau building blocks", summary: "How Tableau thinks about fields and data sources.", topics: ["dimensions-and-measures", "connecting-to-data"] },
        { slug: "building-views", title: "Building views", summary: "Charts and filters that answer a question.", topics: ["basic-charts", "filters"] },
      ],
    },
  ],
};

const LANG: Record<string, string> = { excel: "excel", sql: "sql", python: "python", dax: "dax", tableau: "text" };

function convertChecks(lesson: Lesson, topic: string): QuestionSeed[] {
  return lesson.checks.map((c) => {
    const isTf = c.options.length === 2 && c.options.every((o) => /^(true|false)$/i.test(o.trim()));
    return {
      type: isTf ? "true_false" : "single",
      topic,
      difficulty: "easy",
      prompt: c.q,
      options: c.options.map((label, i) => ({ label, correct: i === c.answer })),
      explanation: c.why,
    } satisfies QuestionSeed;
  });
}

export function legacyCourses(subjectSlug: string): CourseSeed[] {
  const tool = tools.find((t) => t.slug === subjectSlug);
  const groups = GROUPS[subjectSlug] ?? [];
  if (!tool) return [];
  return groups.map((g) => {
    const level = g.course.endsWith("advanced") ? "advanced" : g.course.endsWith("intermediate") ? "intermediate" : "beginner";
    const allTopics = tool.levels.flatMap((l) => l.topics);
    const modules: ModuleSeed[] = g.modules.map((m) => ({
      slug: m.slug,
      title: m.title,
      summary: m.summary,
      lessons: m.topics
        .filter((t) => lessons[`${subjectSlug}/${t}`])
        .map((t) => {
          const lesson = lessons[`${subjectSlug}/${t}`];
          const ref = allTopics.find((x) => x.slug === t)!;
          const minutes = Math.min(30, Math.max(8, Math.round((lesson.explanation.join(" ").length + lesson.examples.length * 300) / 180)));
          return {
            slug: t,
            title: ref.title,
            summary: lesson.summary,
            minutes,
            content: {
              objectives: lesson.objectives?.length ? lesson.objectives : [lesson.summary],
              explanation: lesson.explanation,
              syntax: lesson.syntax || undefined,
              syntaxLanguage: LANG[tool.lang],
              examples: lesson.examples.map((e) => ({ title: e.title, code: e.code, note: e.note })),
              playground: lesson.playground,
              scenario: lesson.scenario,
              mistakes: lesson.mistakes,
              practice: lesson.practice as never,
              interview: lesson.interview ?? [],
              summary: [lesson.summary],
              language: LANG[tool.lang],
            },
            quiz: convertChecks(lesson, ref.title),
          };
        }),
    }));
    return { slug: g.course, title: g.title, level, summary: g.summary, description: tool.description, modules };
  });
}
