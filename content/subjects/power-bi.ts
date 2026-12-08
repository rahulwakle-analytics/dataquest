import { mc, tf, type CourseSeed } from "../seed-types";

export const powerBiCourses: CourseSeed[] = [
  {
    slug: "power-bi-intermediate",
    title: "DAX and Modelling in Practice",
    level: "intermediate",
    summary: "Filter context, CALCULATE, time intelligence and model relationships.",
    description:
      "Go beyond simple SUM measures. Understand how filter context works, change it with CALCULATE, write time-intelligence measures and design relationships that filter correctly. These are concept exercises; they do not run Power BI Desktop.",
    modules: [
      {
        slug: "filter-context",
        title: "Filter context and CALCULATE",
        summary: "How measures respond to slicers, rows and filters.",
        lessons: [
          {
            slug: "filter-context",
            title: "Understanding filter context",
            summary: "Why the same measure shows different numbers in different places.",
            minutes: 13,
            content: {
              objectives: ["Explain filter context", "Predict a measure's value in a visual", "Distinguish measures from calculated columns"],
              explanation: [
                "A DAX measure has no single value. It is evaluated for each cell of a visual using the filters that apply there: slicers, the row and column headers, page and report filters. That set of filters is the filter context.",
                "If Total Sales = SUM(Sales[Amount]) is placed in a table with Region on rows, the North row is evaluated with Region = \"North\" in the filter context, so it shows only North sales. The total row has no region filter, so it shows all regions.",
                "Calculated columns are computed once per row when data refreshes and stored in the model. Measures are computed at query time in the current filter context. Use measures for aggregations that should respond to slicers.",
              ],
              syntax: "Total Sales = SUM ( Sales[Amount] )",
              syntaxLanguage: "dax",
              keyTerms: [
                { term: "Filter context", definition: "The set of filters applied when a measure is evaluated." },
                { term: "Measure", definition: "A calculation evaluated at query time in the current filter context." },
                { term: "Calculated column", definition: "A value computed for every row at refresh and stored in the table." },
              ],
              mistakes: [{ mistake: "Using a calculated column for a ratio that should respond to slicers.", fix: "Write a measure so it recalculates in each filter context." }],
              summary: ["Measures depend on filter context.", "Each visual cell has its own filter context.", "Use measures, not columns, for aggregations."],
            },
            quiz: [
              mc(
                "A table visual shows Total Sales by Region and a slicer is set to Year = 2026. What filter context applies to the \"North\" row?",
                ["Region = North and Year = 2026", "Only Region = North", "Only Year = 2026", "No filters"],
                "Both the row header and the slicer contribute to the filter context.",
                { type: "scenario" },
              ),
              tf("A calculated column is recalculated every time a user changes a slicer.", false, "Calculated columns are computed at data refresh. Measures respond to slicers."),
              mc(
                "Which should be a measure rather than a calculated column?",
                ["Profit margin % for whatever is selected in the report", "A product's category label", "Each order line's extended price (quantity × price)", "A customer's age band"],
                "A ratio across the selected rows must be aggregated in the current filter context, which is what measures do.",
              ),
            ],
          },
          {
            slug: "calculate",
            title: "CALCULATE and time intelligence",
            summary: "Change the filter context to compare periods and segments.",
            minutes: 14,
            content: {
              objectives: ["Use CALCULATE to add or replace filters", "Write a share-of-total measure with ALL", "Write year-to-date and prior-year measures"],
              explanation: [
                "CALCULATE evaluates an expression in a modified filter context. CALCULATE([Total Sales], Product[Category] = \"Bikes\") returns bike sales regardless of which category the visual is showing, because the filter on Category is replaced.",
                "ALL removes filters from a table or column. Dividing a measure by the same measure with ALL on a dimension gives a share of total: DIVIDE([Total Sales], CALCULATE([Total Sales], ALL(Product[Category]))).",
                "Time-intelligence functions such as TOTALYTD and SAMEPERIODLASTYEAR need a proper date table marked as a date table, with one row per day and a relationship to the fact table.",
              ],
              syntax: "Sales Share =\nDIVIDE (\n    [Total Sales],\n    CALCULATE ( [Total Sales], ALL ( Product[Category] ) )\n)\n\nSales PY = CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )",
              syntaxLanguage: "dax",
              mistakes: [
                { mistake: "Using the / operator for ratios.", fix: "Use DIVIDE, which handles division by zero." },
                { mistake: "Time intelligence without a continuous date table.", fix: "Create a date table, mark it and relate it to the fact table." },
              ],
              summary: ["CALCULATE modifies filter context.", "ALL removes filters for share-of-total.", "Time intelligence needs a proper date table."],
            },
            quiz: [
              mc(
                "In a visual with Category on rows, what does this measure show in the \"Helmets\" row?",
                ["Bike sales, because the Category filter is replaced", "Helmet sales", "Blank", "Total sales of all categories"],
                "A boolean filter in CALCULATE overrides the existing filter on that column.",
                { type: "code_interpretation", code: "Bike Sales = CALCULATE ( [Total Sales], Product[Category] = \"Bikes\" )", codeLanguage: "dax" },
              ),
              mc(
                "Which function removes filters from a column, enabling a percent-of-total measure?",
                ["ALL", "FILTER", "RELATED", "VALUES"],
                "ALL ignores filters on the given table or column.",
              ),
              tf("Time-intelligence functions work best with a dedicated, continuous date table.", true, "They rely on a complete set of dates to shift and accumulate periods."),
            ],
          },
        ],
      },
    ],
  },
];
