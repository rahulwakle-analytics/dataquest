import { mc, tf, type CourseSeed } from "../seed-types";

export const pythonCourses: CourseSeed[] = [
  {
    slug: "pandas-intermediate",
    title: "pandas for Analysis",
    level: "intermediate",
    summary: "Group, merge and reshape data with pandas.",
    description: "Use pandas the way analysts do day to day: groupby aggregations, merges, handling missing values and pivoting data between long and wide formats.",
    modules: [
      {
        slug: "groupby-and-merge",
        title: "Grouping and combining",
        summary: "Aggregate by groups and combine DataFrames.",
        lessons: [
          {
            slug: "groupby",
            title: "groupby and aggregation",
            summary: "Split, apply, combine.",
            minutes: 13,
            content: {
              objectives: ["Group a DataFrame and aggregate a column", "Apply several aggregations with agg", "Reset the index for a tidy result"],
              explanation: [
                "groupby splits a DataFrame into groups by one or more columns, applies an aggregation to each group and combines the results. df.groupby(\"region\")[\"sales\"].sum() returns total sales per region.",
                "Use .agg to compute several statistics at once, with named aggregations for readable column names. The grouped columns become the index; call .reset_index() to turn them back into columns.",
                "Missing values in the grouping column are dropped by default. Pass dropna=False if you need to see them as their own group.",
              ],
              syntax: "summary = (\n    df.groupby(\"region\")\n      .agg(total_sales=(\"sales\", \"sum\"), orders=(\"order_id\", \"nunique\"))\n      .reset_index()\n)",
              syntaxLanguage: "python",
              mistakes: [
                { mistake: "Counting rows with count() when you need distinct orders.", fix: "Use nunique on the order ID." },
                { mistake: "Losing rows with a missing group key.", fix: "Use dropna=False or fill the key first." },
              ],
              summary: ["groupby splits, aggregates and combines.", "Use named aggregations in agg.", "reset_index turns group keys back into columns."],
            },
            quiz: [
              mc(
                "What does this return?",
                ["Total sales for each region", "The number of regions", "Average sales per order", "A list of every sale"],
                "Grouping by region and summing sales gives one total per region.",
                { type: "code_interpretation", code: "df.groupby(\"region\")[\"sales\"].sum()", codeLanguage: "python" },
              ),
              mc(
                "df has 3 rows: region A sales 10, region A sales 30, region B sales 5. What is the result for A?",
                ["20", "40", "10", "2"],
                "mean of 10 and 30 is 20.",
                { type: "output_prediction", code: "df.groupby(\"region\")[\"sales\"].mean()", codeLanguage: "python" },
              ),
              tf("By default, rows with a missing value in the groupby column are excluded from the groups.", true, "groupby uses dropna=True by default."),
            ],
          },
          {
            slug: "merge",
            title: "Merging DataFrames",
            summary: "Join tables the way SQL does.",
            minutes: 12,
            content: {
              objectives: ["Merge two DataFrames on a key", "Choose inner, left, right or outer merges", "Detect row explosions from duplicate keys"],
              explanation: [
                "pd.merge (or df.merge) combines two DataFrames on matching key columns, like a SQL join. The how argument sets the join type: \"inner\" (default) keeps matches only, \"left\" keeps all rows from the left DataFrame, \"outer\" keeps all rows from both.",
                "If the key is duplicated on both sides, each match is repeated, so a merge can produce more rows than either input. Check row counts before and after, and use validate=\"many_to_one\" to make pandas raise an error if the right-hand key is not unique.",
                "indicator=True adds a _merge column showing whether each row matched, which is handy for finding orders with unknown customers.",
              ],
              syntax: "orders_full = orders.merge(customers, on=\"customer_id\", how=\"left\", validate=\"many_to_one\")",
              syntaxLanguage: "python",
              mistakes: [{ mistake: "Assuming the row count stays the same after a merge.", fix: "Compare len() before and after, and use validate." }],
              summary: ["merge works like SQL joins.", "how controls which rows are kept.", "Duplicate keys multiply rows; validate guards against it."],
            },
            quiz: [
              mc(
                "orders has 1,000 rows; every customer_id appears once in customers, but 50 orders have a customer_id not in customers. How many rows does a left merge return?",
                ["1,000", "950", "1,050", "50"],
                "A left merge keeps every row from orders, and unique customer keys mean no duplication.",
                { type: "output_prediction" },
              ),
              mc(
                "Which merge keeps only rows whose key appears in both DataFrames?",
                ["how=\"inner\"", "how=\"left\"", "how=\"outer\"", "how=\"right\""],
                "Inner merges keep matches only, and inner is the default.",
              ),
              tf("validate=\"many_to_one\" makes pandas raise an error if the right-hand key is not unique.", true, "It protects against unexpected row duplication."),
            ],
          },
        ],
      },
    ],
  },
];
