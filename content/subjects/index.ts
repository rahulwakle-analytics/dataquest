import { legacyCourses } from "../legacy";
import type { CourseSeed, QuestionSeed, SubjectSeed } from "../seed-types";
import { analyticsFundamentals } from "./analytics-fundamentals";
import { businessAnalytics } from "./business-analytics";
import { dataVisualization } from "./data-visualization";
import { excelCourses } from "./excel";
import { interviewPrep } from "./interview-prep";
import { powerBiCourses } from "./power-bi";
import { pythonCourses } from "./python";
import { sqlFinalQuestions } from "./sql";
import { statistics } from "./statistics";
import { tableauCourses } from "./tableau";

type Meta = Omit<SubjectSeed, "courses" | "finalQuestions">;

const meta = (m: Meta, courses: CourseSeed[], finalQuestions: QuestionSeed[] = []): SubjectSeed => ({ ...m, courses, finalQuestions });

/** The ten subjects, in catalogue order. */
export const subjects: SubjectSeed[] = [
  meta(
    {
      slug: "analytics-fundamentals",
      name: "Data Analytics Fundamentals",
      tagline: "How analysts turn questions into answers",
      description: "The analyst's mindset and workflow: framing business questions, understanding data types and quality, cleaning, KPIs and communicating findings.",
      icon: "compass",
      accent: "teal",
    },
    analyticsFundamentals,
  ),
  meta(
    {
      slug: "excel",
      name: "Excel",
      tagline: "The analyst's everyday workbench",
      description: "Build reliable spreadsheets: formulas that survive copy-paste, lookups, conditional aggregation, PivotTables and dashboards that answer business questions.",
      icon: "sheet",
      accent: "green",
    },
    [...legacyCourses("excel"), ...excelCourses],
  ),
  meta(
    {
      slug: "sql",
      name: "SQL",
      tagline: "Ask questions of any database",
      description: "Go from your first SELECT to window functions and query tuning, working against realistic retail and HR databases.",
      icon: "database",
      accent: "blue",
    },
    legacyCourses("sql"),
    sqlFinalQuestions,
  ),
  meta(
    {
      slug: "power-bi",
      name: "Power BI",
      tagline: "Models, measures and dashboards",
      description: "Connect and shape data, design star-schema models, write DAX measures and build reports that decision-makers trust.",
      icon: "bar-chart",
      accent: "amber",
    },
    [...legacyCourses("power-bi"), ...powerBiCourses],
  ),
  meta(
    {
      slug: "python",
      name: "Python for Data Analysis",
      tagline: "Automate analysis with pandas",
      description: "Learn the Python you need for analysis, then load, clean, reshape, aggregate and visualise data with pandas.",
      icon: "code",
      accent: "blue",
    },
    [...legacyCourses("python"), ...pythonCourses],
  ),
  meta(
    {
      slug: "statistics",
      name: "Statistics",
      tagline: "Reason about data with confidence",
      description: "Descriptive statistics, distributions, sampling, confidence intervals, hypothesis tests, A/B testing and regression, explained with business examples.",
      icon: "sigma",
      accent: "violet",
    },
    statistics,
  ),
  meta(
    {
      slug: "data-visualization",
      name: "Data Visualization",
      tagline: "Charts that make the point",
      description: "Choose the right chart, design for clarity and accessibility, build dashboards and tell a story with data.",
      icon: "pie-chart",
      accent: "teal",
    },
    dataVisualization,
  ),
  meta(
    {
      slug: "tableau",
      name: "Tableau",
      tagline: "Visual analytics, fast",
      description: "Build views from dimensions and measures, then move on to calculated fields, parameters, LOD expressions and interactive dashboards.",
      icon: "layout",
      accent: "blue",
    },
    [...legacyCourses("tableau"), ...tableauCourses],
  ),
  meta(
    {
      slug: "business-analytics",
      name: "Business Analytics",
      tagline: "Connect data to decisions",
      description: "Business metrics, unit economics, funnels, cohorts, forecasting basics and turning analysis into recommendations.",
      icon: "briefcase",
      accent: "green",
    },
    businessAnalytics,
  ),
  meta(
    {
      slug: "interview-prep",
      name: "Interview Preparation",
      tagline: "Walk into the interview ready",
      description: "Technical SQL, Excel and statistics questions, case studies, take-home tasks and behavioural answers for data analyst interviews.",
      icon: "mic",
      accent: "amber",
    },
    interviewPrep,
  ),
];
