import { mc, tf, type CourseSeed } from "../seed-types";

export const tableauCourses: CourseSeed[] = [
  {
    slug: "tableau-intermediate",
    title: "Tableau Calculations",
    level: "intermediate",
    summary: "Calculated fields, table calculations and LOD expressions.",
    description: "Learn how Tableau evaluates calculations: row-level and aggregate calculated fields, table calculations computed on the view, and level of detail (LOD) expressions. These are concept lessons; they do not run Tableau.",
    modules: [
      {
        slug: "calculations",
        title: "Calculations in Tableau",
        summary: "Where and when each kind of calculation is computed.",
        lessons: [
          {
            slug: "calculated-fields",
            title: "Calculated fields and table calculations",
            summary: "Row-level, aggregate and view-level calculations.",
            minutes: 12,
            content: {
              objectives: ["Write row-level and aggregate calculated fields", "Explain when a table calculation is computed", "Avoid mixing aggregate and non-aggregate arguments"],
              explanation: [
                "A row-level calculated field is computed for each row of the data source, such as [Price] * [Quantity]. An aggregate calculation works on groups, such as SUM([Profit]) / SUM([Sales]) for profit ratio.",
                "Mixing the two, for example [Profit] / SUM([Sales]), produces an error because one side is per row and the other is aggregated.",
                "Table calculations such as running total, percent of total and rank are computed on the aggregated results already in the view. Their result depends on the view's layout and on the Compute Using setting.",
              ],
              syntax: "// Profit ratio (aggregate)\nSUM([Profit]) / SUM([Sales])\n\n// Running total (table calculation)\nRUNNING_SUM(SUM([Sales]))",
              syntaxLanguage: "text",
              mistakes: [
                { mistake: "Computing a ratio at row level and then averaging it.", fix: "Aggregate numerator and denominator first: SUM(a) / SUM(b)." },
                { mistake: "Ignoring the Compute Using direction.", fix: "Check whether the table calculation runs across or down the table." },
              ],
              summary: ["Row-level vs aggregate calculations.", "Do not mix aggregated and non-aggregated arguments.", "Table calculations depend on the view."],
            },
            quiz: [
              mc(
                "Which is the correct profit-ratio calculation for a view aggregated by region?",
                ["SUM([Profit]) / SUM([Sales])", "AVG([Profit] / [Sales])", "[Profit] / SUM([Sales])", "SUM([Profit] / [Sales])"],
                "Aggregate both parts first so each region's ratio weights orders by their sales.",
              ),
              tf("Table calculations are computed on the aggregated values already in the view.", true, "That is why they change when the view's layout changes."),
              mc(
                "Why does [Profit] / SUM([Sales]) produce an error?",
                ["It mixes a row-level field with an aggregate", "Division is not allowed in Tableau", "SUM cannot be used on Sales", "Profit must be a dimension"],
                "Both arguments must be at the same level: either both row-level or both aggregated.",
                { type: "code_interpretation" },
              ),
            ],
          },
          {
            slug: "lod-expressions",
            title: "Level of detail expressions",
            summary: "Compute at a different level of detail than the view.",
            minutes: 13,
            content: {
              objectives: ["Explain FIXED, INCLUDE and EXCLUDE", "Use FIXED to compute a per-customer value", "Know how FIXED interacts with filters"],
              explanation: [
                "LOD expressions compute an aggregate at a level of detail you choose, independently of the view. {FIXED [Customer ID] : MIN([Order Date])} returns each customer's first order date, whatever the view shows.",
                "INCLUDE adds dimensions to the view's level of detail (useful for averages of per-customer totals), and EXCLUDE removes them (useful for comparing each row with a regional total).",
                "FIXED expressions are computed before dimension filters, so a normal filter does not change them. To make a filter apply first, add it to context.",
              ],
              syntax: "{ FIXED [Customer ID] : MIN([Order Date]) }\n{ INCLUDE [Customer ID] : SUM([Sales]) }\n{ EXCLUDE [Region] : SUM([Sales]) }",
              syntaxLanguage: "text",
              mistakes: [{ mistake: "Expecting a regular dimension filter to change a FIXED result.", fix: "Add the filter to context so it is applied before FIXED." }],
              summary: ["FIXED sets an explicit level of detail.", "INCLUDE adds and EXCLUDE removes dimensions.", "FIXED runs before dimension filters unless you use context filters."],
            },
            quiz: [
              mc(
                "What does {FIXED [Customer ID] : MIN([Order Date])} return?",
                ["Each customer's first order date", "The earliest order date in the whole dataset only", "The number of customers", "Each order's date"],
                "FIXED computes MIN(Order Date) once per customer.",
                { type: "code_interpretation" },
              ),
              tf("A regular dimension filter is applied before FIXED LOD expressions are calculated.", false, "FIXED is computed before dimension filters; use a context filter to change that."),
              mc(
                "You want each region's sales alongside the overall total, in a view broken down by region. Which expression gives the overall total?",
                ["{ EXCLUDE [Region] : SUM([Sales]) }", "{ INCLUDE [Region] : SUM([Sales]) }", "SUM([Sales])", "RUNNING_SUM([Sales])"],
                "EXCLUDE removes Region from the view's level of detail, giving the total across regions.",
              ),
            ],
          },
        ],
      },
    ],
  },
];
