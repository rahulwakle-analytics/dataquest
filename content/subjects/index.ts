import { legacyCourses } from "../legacy";
import type { CourseSeed, ModuleSeed, QuestionSeed, SubjectSeed } from "../seed-types";
import { analyticsFundamentals } from "./analytics-fundamentals";
import { analyticsAdvanced, analyticsIntermediate } from "./analytics-fundamentals-advanced";
import { businessAnalytics } from "./business-analytics";
import { businessAdvanced, businessIntermediate } from "./business-analytics-advanced";
import { dataVisualization } from "./data-visualization";
import { dataVizAdvanced, dataVizIntermediate } from "./data-visualization-advanced";
import { excelCourses } from "./excel";
import { excelAdvanced } from "./excel-advanced";
import { interviewPrep } from "./interview-prep";
import { interviewAdvanced, interviewIntermediateModules } from "./interview-prep-advanced";
import { powerBiCourses } from "./power-bi";
import { powerBiAdvanced, powerBiIntermediateModules } from "./power-bi-advanced";
import { pythonCourses } from "./python";
import { pythonAdvanced } from "./python-advanced";
import { sqlFinalQuestions } from "./sql";
import { statistics } from "./statistics";
import { statisticsAdvanced, statisticsIntermediateModules } from "./statistics-advanced";
import { tableauCourses } from "./tableau";
import { tableauAdvanced, tableauIntermediateModules } from "./tableau-advanced";

type Meta = Omit<SubjectSeed, "courses" | "finalQuestions">;

const meta = (m: Meta, courses: CourseSeed[], finalQuestions: QuestionSeed[] = []): SubjectSeed => ({ ...m, courses, finalQuestions });

/** Appends extra modules to the course at the given level. */
const extend = (courses: CourseSeed[], level: CourseSeed["level"], extra: ModuleSeed[]): CourseSeed[] =>
  courses.map((c) => (c.level === level ? { ...c, modules: [...c.modules, ...extra] } : c));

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
    [...analyticsFundamentals, analyticsIntermediate, analyticsAdvanced],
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
    [...legacyCourses("excel"), ...excelCourses, excelAdvanced],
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
    [
      ...legacyCourses("power-bi"),
      ...extend(powerBiCourses, "intermediate", powerBiIntermediateModules),
      powerBiAdvanced,
    ],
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
    [...legacyCourses("python"), ...pythonCourses, pythonAdvanced],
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
    [...extend(statistics, "intermediate", statisticsIntermediateModules), statisticsAdvanced],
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
    [...dataVisualization, dataVizIntermediate, dataVizAdvanced],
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
    [...legacyCourses("tableau"), ...extend(tableauCourses, "intermediate", tableauIntermediateModules), tableauAdvanced],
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
    [...businessAnalytics, businessIntermediate, businessAdvanced],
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
    [...extend(interviewPrep, "intermediate", interviewIntermediateModules), interviewAdvanced],
  ),
];
