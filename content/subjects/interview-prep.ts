import { mc, tf, type CourseSeed } from "../seed-types";

export const interviewPrep: CourseSeed[] = [
  {
    slug: "analyst-interview-essentials",
    title: "Data Analyst Interview Essentials",
    level: "intermediate",
    summary: "Technical questions, case studies and behavioural answers for analyst interviews.",
    description:
      "Practise the question types that come up in data analyst interviews: SQL and spreadsheet technical questions, metric and case questions, and behavioural questions answered with clear structure.",
    modules: [
      {
        slug: "technical-questions",
        title: "Technical questions",
        summary: "SQL, spreadsheet and statistics questions interviewers ask most.",
        lessons: [
          {
            slug: "sql-interview-questions",
            title: "SQL interview questions",
            summary: "Joins, aggregation, NULLs and window functions as interviewers ask them.",
            minutes: 15,
            content: {
              objectives: ["Explain the difference between WHERE and HAVING", "Predict the row counts of different joins", "Solve top-N-per-group with a window function"],
              explanation: [
                "SQL rounds usually test a handful of ideas: filtering before and after aggregation, join behaviour, NULL handling and window functions. Interviewers care as much about how you reason out loud as about the final query.",
                "WHERE filters rows before grouping; HAVING filters groups after aggregation. A LEFT JOIN keeps every row from the left table, filling NULLs where there is no match. Remember that COUNT(column) ignores NULLs, while COUNT(*) counts rows.",
                "Top-N-per-group questions (\"the highest-paid employee in each department\") are usually solved with ROW_NUMBER() or RANK() over a partition, then filtered in an outer query.",
              ],
              syntax: "SELECT department, name, salary\nFROM (\n  SELECT department, name, salary,\n         ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC) AS rn\n  FROM employees\n) ranked\nWHERE rn = 1;",
              syntaxLanguage: "sql",
              steps: [
                { title: "Clarify", body: "Ask about ties, NULLs and the expected output columns." },
                { title: "Sketch", body: "Say which tables, joins and grain you will use before writing." },
                { title: "Write", body: "Build the query step by step, using CTEs for readability." },
                { title: "Check", body: "Walk through a few rows by hand and mention edge cases." },
              ],
              mistakes: [
                { mistake: "Filtering an aggregate in WHERE.", fix: "Use HAVING for conditions on SUM, COUNT or AVG." },
                { mistake: "Ignoring ties in top-N questions.", fix: "Ask whether ties should be included, then choose RANK or ROW_NUMBER." },
              ],
              interview: [
                { q: "What is the difference between RANK and DENSE_RANK?", a: "Both give tied rows the same rank. RANK skips the following numbers (1, 1, 3), DENSE_RANK does not (1, 1, 2)." },
                { q: "How do you find duplicate emails in a users table?", a: "GROUP BY email HAVING COUNT(*) > 1." },
              ],
              summary: ["WHERE before grouping, HAVING after.", "LEFT JOIN keeps all left rows.", "Window functions solve top-N per group."],
            },
            quiz: [
              mc(
                "You want departments whose average salary is above 60,000. Where does the condition go?",
                ["HAVING AVG(salary) > 60000", "WHERE AVG(salary) > 60000", "ORDER BY AVG(salary) > 60000", "SELECT AVG(salary) > 60000"],
                "Conditions on aggregates belong in HAVING, which runs after GROUP BY.",
                { type: "code_interpretation" },
              ),
              mc(
                "customers has 100 rows. 70 customers have placed at least one order. How many rows does this return?",
                ["100", "70", "30", "It depends on the number of orders per customer"],
                "COUNT(o.id) returns 0 for customers without orders, and GROUP BY c.id gives exactly one row per customer: 100 rows.",
                {
                  type: "output_prediction",
                  code: "SELECT c.id, COUNT(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id;",
                  codeLanguage: "sql",
                },
              ),
              mc(
                "Salaries 90, 90, 80 are ranked with DENSE_RANK() in descending order. What rank does 80 get?",
                ["2", "3", "1", "NULL"],
                "DENSE_RANK does not skip numbers after ties, so the ranks are 1, 1, 2.",
                { type: "output_prediction" },
              ),
            ],
          },
          {
            slug: "excel-and-stats-questions",
            title: "Spreadsheet and statistics questions",
            summary: "Lookups, PivotTables and the statistics concepts interviewers check.",
            minutes: 12,
            content: {
              objectives: ["Explain XLOOKUP versus VLOOKUP", "Describe when to use a PivotTable", "Answer common statistics questions in plain language"],
              explanation: [
                "Spreadsheet questions focus on practical skills: lookups, conditional aggregation and summarising with PivotTables. Be ready to say why you would choose one approach over another.",
                "VLOOKUP searches the first column of a range and returns a column to the right, by index number; with an omitted last argument it does an approximate match. XLOOKUP takes separate lookup and return ranges, defaults to an exact match and can return values to the left.",
                "Statistics questions usually check understanding rather than formulas: when to use the median, what a p-value means, why correlation is not causation and how you would design an A/B test.",
              ],
              keyTerms: [
                { term: "XLOOKUP", definition: "Lookup function with separate lookup and return arrays and exact match by default." },
                { term: "SUMIFS", definition: "Sums values meeting one or more conditions." },
                { term: "PivotTable", definition: "A tool to group, aggregate and reshape data interactively." },
              ],
              interview: [
                { q: "Why might VLOOKUP return a wrong value without an error?", a: "If the last argument is omitted or TRUE it does an approximate match, which on unsorted data can silently return the wrong row. Use FALSE or XLOOKUP for exact matches." },
                { q: "Mean or median for salary data?", a: "Usually the median, because salaries are right-skewed and a few high earners pull the mean up." },
              ],
              mistakes: [{ mistake: "Answering \"I'd just use a VLOOKUP\" without mentioning exact match.", fix: "Mention exact matching and how you would handle missing keys." }],
              summary: ["Know XLOOKUP's advantages over VLOOKUP.", "PivotTables are for quick grouping and summaries.", "Explain statistics concepts in business language."],
            },
            quiz: [
              mc(
                "Which is an advantage of XLOOKUP over VLOOKUP?",
                ["It can return a value from a column to the left of the lookup column", "It only works on sorted data", "It requires a column index number", "It always performs an approximate match"],
                "XLOOKUP takes separate lookup and return ranges, so the return column can be anywhere.",
              ),
              mc(
                "What does this formula return if the order total in C2:C100 for region \"North\" in B2:B100 adds up to 12,400?",
                ["12,400", "The number of North orders", "The average North order", "An error, because SUMIFS needs three conditions"],
                "SUMIFS(sum_range, criteria_range, criteria) sums C where B equals \"North\".",
                { type: "code_interpretation", code: "=SUMIFS(C2:C100, B2:B100, \"North\")", codeLanguage: "excel" },
              ),
              tf("VLOOKUP with its last argument omitted performs an exact match.", false, "Omitting the last argument means TRUE (approximate match), a common source of silent errors."),
            ],
          },
        ],
      },
      {
        slug: "case-and-behavioural",
        title: "Case studies and behavioural questions",
        summary: "Structure your thinking and your stories.",
        lessons: [
          {
            slug: "metric-case-questions",
            title: "Metric investigation cases",
            summary: "A structure for \"metric X dropped, what would you do?\"",
            minutes: 13,
            content: {
              objectives: ["Apply a repeatable structure to metric-drop cases", "Separate data issues from real changes", "Segment a metric to locate the cause"],
              explanation: [
                "A very common case question is: \"Daily orders dropped 15% yesterday. How would you investigate?\" Interviewers want a calm, structured approach, not an immediate guess.",
                "First rule out data problems: did tracking change, did a pipeline fail, is the drop in every source? Then check timing and context: is it seasonal, a holiday, a release, a competitor event? Next segment the metric by platform, region, channel, new versus returning customers, to find where the drop is concentrated.",
                "Finally, form a hypothesis, say what data would confirm it and what you would recommend. Close by summarising the structure you used.",
              ],
              steps: [
                { title: "Clarify", body: "Exact metric definition, size and timing of the change, compared with what." },
                { title: "Validate", body: "Check tracking, pipelines and whether other metrics moved consistently." },
                { title: "Context", body: "Seasonality, releases, marketing changes, outages, competitor events." },
                { title: "Segment", body: "Break down by platform, region, channel and customer type." },
                { title: "Conclude", body: "State the most likely cause, the evidence needed and the next action." },
              ],
              mistakes: [{ mistake: "Jumping straight to a cause such as \"a competitor launched\".", fix: "Validate the data and segment first; let the data point to the cause." }],
              summary: ["Clarify, validate, context, segment, conclude.", "Rule out data issues first.", "Segmentation locates the cause."],
            },
            quiz: [
              mc(
                "Daily sign-ups dropped 40% overnight. What should you check first?",
                ["Whether tracking or the data pipeline changed", "Competitors' pricing", "Long-term seasonality", "Next year's forecast"],
                "Sudden, large drops are often data issues. Rule those out before investigating behaviour.",
                { type: "scenario" },
              ),
              mc(
                "After segmenting, you find the drop is entirely on Android, starting the day a new app version was released. What is the best next step?",
                ["Check the Android release for a bug in the sign-up flow and share evidence with the app team", "Conclude the whole market is shrinking", "Ignore it because iOS is fine", "Lower prices immediately"],
                "The timing and segment point to the release. Confirm with funnel data and alert the owning team.",
                { type: "business_case" },
              ),
              tf("Segmenting a metric by platform, region and channel helps locate the source of a change.", true, "A drop concentrated in one segment narrows the possible causes quickly."),
            ],
          },
          {
            slug: "behavioural-star",
            title: "Behavioural answers with STAR",
            summary: "Tell clear, specific stories about your work.",
            minutes: 9,
            content: {
              objectives: ["Structure answers with Situation, Task, Action, Result", "Quantify results honestly", "Prepare stories for common behavioural questions"],
              explanation: [
                "Behavioural questions (\"Tell me about a time you found an error in your analysis\") are best answered with STAR: Situation, Task, Action, Result. Spend most of the time on your actions and the result.",
                "Use \"I\" for what you did, and be specific: which data, which tools, which decision. Quantify the result where you honestly can, for example \"cut report preparation from four hours to twenty minutes\".",
                "Prepare four or five stories in advance that cover influencing a stakeholder, handling ambiguity, a mistake you made, a tight deadline and a project you are proud of. Most behavioural questions can be answered from that set.",
              ],
              keyTerms: [
                { term: "STAR", definition: "Situation, Task, Action, Result: a structure for behavioural answers." },
                { term: "Behavioural question", definition: "A question about how you handled a past situation." },
              ],
              mistakes: [
                { mistake: "Describing what \"we\" did without your own contribution.", fix: "Be clear about your specific actions." },
                { mistake: "Ending without a result.", fix: "Finish with the outcome and what you learned." },
              ],
              summary: ["Situation, Task, Action, Result.", "Focus on your actions and measurable results.", "Prepare a small set of reusable stories."],
            },
            quiz: [
              mc("In a STAR answer, which part should usually take the most time?", ["Action", "Situation", "Task", "Small talk before the answer"], "Interviewers want to understand what you did and how you thought."),
              tf("Inventing impressive numbers for the Result section is acceptable if they sound realistic.", false, "Interviewers probe details. Use honest figures or describe the result qualitatively."),
              mc(
                "Which answer opening best fits the STAR structure for \"Tell me about a time you handled unclear requirements\"?",
                [
                  "In my last role, a manager asked for a \"churn report\" with no definition, and I was responsible for delivering it within a week.",
                  "I am a very detail-oriented person.",
                  "Requirements are always unclear in analytics.",
                  "I would ask lots of questions.",
                ],
                "It sets the Situation and Task concretely, ready for the Action and Result.",
              ),
            ],
          },
        ],
      },
    ],
  },
];
