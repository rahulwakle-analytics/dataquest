import { mc, ms, tf, type CourseSeed, type ModuleSeed } from "../seed-types";

/** Extra module for the existing intermediate course "analyst-interview-essentials". */
export const interviewIntermediateModules: ModuleSeed[] = [
  {
    slug: "tool-questions",
    title: "Tool questions",
    summary: "Python, Power BI and Tableau questions interviewers ask.",
    lessons: [
      {
        slug: "python-and-bi-questions",
        title: "Python, Power BI and Tableau interview questions",
        summary: "Answer the most common tool questions clearly and correctly.",
        minutes: 15,
        content: {
          objectives: [
            "Answer core pandas questions: loc and iloc, merge and concat, missing values",
            "Explain calculated columns versus measures and CALCULATE in Power BI",
            "Explain LOD expressions versus table calculations and extracts versus live in Tableau",
          ],
          explanation: [
            "Tool questions check that you understand concepts, not that you have memorised syntax. A good answer defines the concept, gives a short example and says when you would use it.",
            "pandas: loc selects by label (df.loc[df[\"region\"] == \"North\", \"sales\"]) and iloc by integer position (df.iloc[0:5, 2]). merge joins on keys like a SQL join; concat stacks DataFrames vertically or side by side. For missing values, first understand why they are missing, then drop, fill (with a constant, median or forward fill for time series) or flag them, and say how the choice affects results.",
            "Power BI: a calculated column is computed row by row when the data is refreshed and stored in the model; a measure is computed at query time in the current filter context. Use measures for aggregations such as totals and ratios. CALCULATE evaluates an expression in a modified filter context, for example CALCULATE([Total Sales], 'Product'[Category] = \"Bikes\"). A star schema with one-to-many relationships from dimensions to facts is the recommended model.",
            "Tableau: LOD expressions compute at a specified level of detail independently of the view (FIXED, INCLUDE, EXCLUDE); table calculations compute on the aggregated results in the view (running totals, rank, percent of total). An extract is a snapshot optimised for speed; a live connection always queries current data.",
            "If you do not know an answer, say how you would find out: \"I haven't used that function, but I'd expect it to work like X; I'd check the documentation and test it on a small example.\" That is a strong answer.",
          ],
          keyTerms: [
            { term: "loc / iloc", definition: "pandas selection by label (loc) or by integer position (iloc)." },
            { term: "Measure (Power BI)", definition: "A DAX calculation evaluated at query time in the current filter context." },
            { term: "Calculated column", definition: "A DAX calculation evaluated row by row at refresh and stored in the model." },
            { term: "LOD expression", definition: "A Tableau calculation that aggregates at a specified level of detail, independent of the view." },
          ],
          examples: [
            {
              title: "A strong answer structure",
              note: "Q: \"What is the difference between a measure and a calculated column?\" A: \"A calculated column is computed for each row at refresh and stored, so it uses memory and works like any other column, for example a price band. A measure is calculated when a visual asks for it, in that visual's filter context, so it is right for totals and ratios like margin %. I default to measures for aggregations.\"",
            },
          ],
          scenario: {
            title: "A technical screen",
            body: "A candidate is asked how they would handle missing values in a customer age column. Instead of listing methods, they ask how many are missing and why, explain that 3% missing at random could be filled with the median and flagged, while 40% missing for one channel suggests a collection issue to fix at source, and mention checking whether results change with each approach.",
          },
          mistakes: [
            { mistake: "Reciting definitions without examples.", fix: "Add a one-line example and when you would use it." },
            { mistake: "Saying missing values should always be dropped.", fix: "Explain that the choice depends on why they are missing and how much." },
            { mistake: "Guessing confidently when unsure.", fix: "Say what you know, how you would check, and reason it through." },
          ],
          practice: [
            {
              title: "Answer in three sentences",
              prompt: "Answer: \"In Tableau, when would you use an LOD expression instead of a table calculation?\"",
              difficulty: "Medium",
              solution: "I use an LOD expression when I need an aggregate at a level of detail different from the view that should not change with the layout, such as each customer's first order date or total lifetime sales. I use a table calculation for calculations on what is already in the view, such as running totals, ranks or percent of total. LOD expressions are computed in the data source query, while table calculations are computed on the aggregated results.",
              explanation: "Definition, example and when to use each.",
            },
          ],
          interview: [
            {
              q: "How do you handle missing data?",
              a: "I first measure how much is missing and investigate why: random gaps, a process issue or a meaningful absence. Depending on that, I drop rows, fill with a sensible value such as the median or a forward fill for time series, or keep them as their own category, and I flag imputed values. I check whether the conclusions change with the approach and document the choice.",
            },
          ],
          summary: [
            "Define, give an example, say when to use it.",
            "Know loc/iloc, merge/concat and missing-value strategies; measures vs columns and CALCULATE; LOD vs table calculations.",
            "When unsure, reason aloud and explain how you would check.",
          ],
        },
        quiz: [
          mc(
            "In pandas, what does df.iloc[0:3] return?",
            ["The first three rows by position", "Rows with index labels 0 to 3 inclusive", "The first three columns", "Rows where a column equals 3"],
            "iloc uses integer positions and, like Python slices, excludes the end position.",
            { type: "code_interpretation", code: "df.iloc[0:3]", codeLanguage: "python" },
          ),
          mc(
            "In Power BI, which should you use for a margin % that must respond to slicers?",
            ["A measure", "A calculated column", "A calculated table", "A static value"],
            "Measures are evaluated in the current filter context.",
          ),
          tf("A Tableau FIXED LOD expression changes whenever the view's dimensions change.", false, "FIXED computes at the specified dimensions regardless of the view."),
        ],
      },
    ],
  },
];

/** Advanced interview preparation: hard SQL patterns, product cases, take-homes and portfolio. */
export const interviewAdvanced: CourseSeed = {
  slug: "senior-analyst-interviews",
  title: "Senior Analyst Interview Preparation",
  level: "advanced",
  summary: "Advanced SQL patterns, product and experiment cases, take-home assignments and portfolio presentations.",
  description:
    "Prepare for the harder rounds of analyst interviews: SQL problems that need window functions and clever grouping, product sense and experiment design cases, take-home assignments judged on clarity as much as correctness, and presenting your own projects with impact.",
  modules: [
    {
      slug: "advanced-technical-rounds",
      title: "Advanced technical rounds",
      summary: "SQL patterns and product cases.",
      lessons: [
        {
          slug: "advanced-sql-patterns",
          title: "Advanced SQL interview patterns",
          summary: "Gaps and islands, retention, deduplication and running metrics.",
          minutes: 18,
          content: {
            objectives: [
              "Solve consecutive-day (gaps and islands) problems",
              "Write a cohort retention query",
              "Deduplicate records and compute running totals with window functions",
            ],
            explanation: [
              "Senior SQL rounds reuse a small number of patterns. Recognising the pattern quickly leaves time to talk about edge cases, which is what interviewers want to hear.",
              "Gaps and islands: to find streaks of consecutive days, number each user's distinct active dates with ROW_NUMBER() and subtract that number from the date. Consecutive dates give the same result, which becomes a group key for the streak.",
              "Retention: assign each user a cohort (for example the month of their first order), then count, for each cohort, how many users were active in each later month. Divide by the cohort size. Use date arithmetic on month starts, and be clear whether \"month 1\" means the calendar month after the cohort month or 30 days after sign-up.",
              "Deduplication: when a table contains several versions of a record, keep the latest with ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC) and filter to row number 1.",
              "Running metrics: SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date) gives a running total; AVG(...) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) gives a 7-row moving average. Know the difference between ROW_NUMBER (unique numbers), RANK (ties share a rank, then gaps) and DENSE_RANK (ties share a rank, no gaps).",
            ],
            syntax:
              "-- Gaps and islands: login streaks (PostgreSQL)\nWITH days AS (\n  SELECT DISTINCT user_id, login_date FROM logins\n), grouped AS (\n  SELECT user_id, login_date,\n         login_date - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS int) AS grp\n  FROM days\n)\nSELECT user_id, MIN(login_date) AS start_date, MAX(login_date) AS end_date, COUNT(*) AS streak_days\nFROM grouped\nGROUP BY user_id, grp;\n\n-- Cohort retention\nWITH first_orders AS (\n  SELECT customer_id, DATE_TRUNC('month', MIN(order_date)) AS cohort\n  FROM orders GROUP BY customer_id\n), activity AS (\n  SELECT DISTINCT o.customer_id, f.cohort, DATE_TRUNC('month', o.order_date) AS month\n  FROM orders o JOIN first_orders f USING (customer_id)\n)\nSELECT cohort,\n       (EXTRACT(YEAR FROM month) - EXTRACT(YEAR FROM cohort)) * 12\n         + EXTRACT(MONTH FROM month) - EXTRACT(MONTH FROM cohort) AS month_number,\n       COUNT(*) AS active_customers\nFROM activity\nGROUP BY 1, 2\nORDER BY 1, 2;",
            syntaxLanguage: "sql",
            keyTerms: [
              { term: "Gaps and islands", definition: "A family of problems that group consecutive values (islands) separated by breaks (gaps)." },
              { term: "Cohort", definition: "A group of users who share a starting event in the same period, such as first purchase month." },
              { term: "DENSE_RANK", definition: "A window function that gives tied rows the same rank without leaving gaps." },
            ],
            examples: [
              {
                title: "Why subtracting the row number works",
                note: "Dates 1, 2, 3, 6, 7 June get row numbers 1 to 5. Date minus row number gives 31 May, 31 May, 31 May, 1 June, 1 June. The first three share one group (a 3-day streak) and the last two share another (a 2-day streak).",
              },
            ],
            scenario: {
              title: "The live coding round",
              body: "A candidate is asked for each user's longest streak of consecutive active days. They state the pattern (gaps and islands), ask whether multiple events per day count once (yes, so they use DISTINCT), write the CTEs, wrap the final query in MAX(streak_days) per user and mention time zones as an edge case for what counts as a day.",
            },
            mistakes: [
              { mistake: "Forgetting to deduplicate dates before ROW_NUMBER in gaps and islands.", fix: "Use DISTINCT dates, or multiple events on one day will break the streak logic." },
              { mistake: "Using RANK when the question wants the 2nd distinct value.", fix: "Use DENSE_RANK so ties do not create gaps." },
              { mistake: "Not defining retention precisely.", fix: "State the cohort definition and what counts as active in month N." },
            ],
            practice: [
              {
                title: "Latest record per customer",
                prompt: "customer_versions(customer_id, email, updated_at) has several rows per customer. Write a query returning only the latest row for each customer.",
                difficulty: "Medium",
                solution: "SELECT customer_id, email, updated_at\nFROM (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY updated_at DESC) AS rn\n  FROM customer_versions\n) v\nWHERE rn = 1;",
                explanation: "ROW_NUMBER gives exactly one row per customer even if two versions share a timestamp; mention that tie-breaking needs another column if it matters.",
              },
            ],
            interview: [
              {
                q: "How would you find the second-highest salary in each department?",
                a: "Use DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) in a subquery and keep rank 2. DENSE_RANK handles ties so the second distinct salary is returned even if several people share the top salary. I would confirm with the interviewer whether they want the second distinct value or the second person.",
              },
            ],
            summary: [
              "Gaps and islands: date minus ROW_NUMBER groups consecutive days.",
              "Retention: define cohorts and activity precisely, then count by cohort and month number.",
              "ROW_NUMBER for dedup, DENSE_RANK for distinct ranks, window SUM/AVG for running metrics.",
            ],
          },
          quiz: [
            mc(
              "Salaries in a department are 100, 100 and 90. What does DENSE_RANK() OVER (ORDER BY salary DESC) give for 90?",
              ["2", "3", "1", "NULL"],
              "Ties share rank 1 and DENSE_RANK leaves no gap, so 90 gets 2. RANK would give 3.",
              { type: "output_prediction", code: "DENSE_RANK() OVER (ORDER BY salary DESC)", codeLanguage: "sql" },
            ),
            mc(
              "A user was active on 1, 2, 3, 6 and 7 June. Using date minus ROW_NUMBER, how many streaks are found?",
              ["2", "1", "3", "5"],
              "1–3 June form one group and 6–7 June another.",
              { type: "output_prediction" },
            ),
            mc(
              "Which window frame gives a 7-day moving average on a table with one row per day?",
              ["ROWS BETWEEN 6 PRECEDING AND CURRENT ROW", "ROWS BETWEEN 7 PRECEDING AND 7 FOLLOWING", "ROWS UNBOUNDED PRECEDING", "PARTITION BY day"],
              "Six previous rows plus the current row make seven.",
              { type: "code_interpretation" },
            ),
            tf("In a gaps-and-islands query, multiple events on the same day should be reduced to one row per day first.", true, "Otherwise row numbers increase without the date increasing, breaking the grouping."),
          ],
        },
        {
          slug: "product-and-experiment-cases",
          title: "Product sense and experiment design cases",
          summary: "Structure open-ended product questions and design a test on the spot.",
          minutes: 16,
          content: {
            objectives: [
              "Structure answers to \"how would you measure the success of X?\"",
              "Design an A/B test including metrics, guardrails and sample size",
              "Discuss trade-offs and risks like a senior analyst",
            ],
            explanation: [
              "Product cases are open-ended on purpose. Interviewers look for structure, sensible assumptions and business judgement, not one correct answer. Think aloud, and check in with the interviewer as you go.",
              "For \"how would you measure success of feature X?\": clarify the feature's goal and users, define a primary success metric tied to that goal, add supporting metrics that explain it, and guardrail metrics that must not get worse (such as cancellations, latency or support contacts). Explain how you would separate the feature's effect from other changes, ideally with an experiment.",
              "For \"design an experiment\": state the hypothesis, unit of randomisation (user, session, store), primary metric and minimum detectable effect, estimated sample size and duration, guardrails, and how you will decide. Mention risks: novelty effects, network effects between users (for example in marketplaces), and seasonality.",
              "When results are mixed, such as the primary metric up but a guardrail down, show judgement: quantify the trade-off in business terms and propose a decision or a follow-up test.",
              "Close with a recommendation. A structured answer that reaches a clear, caveated conclusion scores better than an exhaustive list of metrics.",
            ],
            keyTerms: [
              { term: "Primary metric", definition: "The single metric that decides whether a change succeeded." },
              { term: "Guardrail metric", definition: "A metric that must not get significantly worse as a result of the change." },
              { term: "Unit of randomisation", definition: "The entity assigned to control or treatment, such as user or store." },
              { term: "Novelty effect", definition: "A temporary change in behaviour because something is new, which fades over time." },
            ],
            steps: [
              { title: "Clarify", body: "Goal of the feature, users affected, constraints." },
              { title: "Metrics", body: "Primary metric, supporting metrics and guardrails." },
              { title: "Method", body: "Experiment design: unit, sample size, duration, risks." },
              { title: "Decide", body: "Decision rules, trade-offs and a recommendation." },
            ],
            examples: [
              {
                title: "Measuring a \"save for later\" button",
                note: "Goal: recover purchases that would otherwise be abandoned. Primary metric: purchase conversion per user within 14 days. Supporting: save rate, share of saved items later bought. Guardrails: immediate checkout conversion, page load time. Design: user-level A/B test for two full weeks, sized for a 2% relative lift in conversion.",
              },
            ],
            scenario: {
              title: "Mixed results",
              body: "An interviewer says the variant raised orders 3% but increased refund requests 8%. The candidate quantifies both: extra orders add £120k gross profit a month, while extra refunds cost £45k. They recommend shipping with a fix for the product information that drives refunds, then re-measuring refunds after the fix.",
            },
            mistakes: [
              { mistake: "Listing many metrics without choosing a primary one.", fix: "Name one primary metric and explain why." },
              { mistake: "Ignoring guardrails.", fix: "Name what must not get worse and how you would monitor it." },
              { mistake: "Randomising by session when users see both versions.", fix: "Randomise by user (or a larger unit if users influence each other)." },
            ],
            practice: [
              {
                title: "Design the test",
                prompt: "A food delivery app wants to test showing estimated delivery time on restaurant cards. Outline the experiment.",
                difficulty: "Hard",
                solution: "Hypothesis: showing delivery times increases order conversion by helping users choose. Unit: user. Primary metric: orders per user over the test period. Supporting: click-through to restaurants, distribution of chosen delivery times. Guardrails: late-delivery complaints, cancellations, and actual delivery time (customers may concentrate on fast restaurants and overload them). Duration: at least two full weeks for weekly patterns, sized for the smallest lift worth the change. Risk: supply effects between treatment and control users sharing restaurants; consider a city-level test if they are large.",
                explanation: "Covers hypothesis, unit, metrics, guardrails, duration and a marketplace-specific risk.",
              },
            ],
            interview: [
              {
                q: "How would you measure the success of a new recommendations carousel?",
                a: "I would clarify its goal, likely more relevant purchases. Primary metric: revenue or orders per user. Supporting: carousel click-through and the share of orders containing a recommended item. Guardrails: overall conversion, page speed and returns. I would run a user-level A/B test for full weeks, sized for a meaningful lift, and check whether gains come from new purchases or are cannibalised from other pages.",
              },
            ],
            summary: [
              "Clarify the goal, then choose one primary metric, supporting metrics and guardrails.",
              "Design experiments with the right unit, size and duration, and name the risks.",
              "Weigh trade-offs in business terms and finish with a recommendation.",
            ],
          },
          quiz: [
            mc(
              "In an experiment for a new checkout design, which is the best guardrail metric?",
              ["Payment error rate", "Number of designers on the team", "Total page views on the blog", "Number of experiments running"],
              "A guardrail protects against harm the change might cause.",
            ),
            mc(
              "Riders and drivers in a ride-hailing marketplace share the same supply. Why might user-level randomisation be problematic?",
              ["Treatment users can affect control users through shared supply", "Users cannot be randomised", "Sample sizes are always too large", "Guardrails are not needed"],
              "Interference between groups biases the comparison; city- or time-based designs are often used.",
              { type: "scenario" },
            ),
            ms(
              "Which elements belong in an experiment design answer?",
              [
                ["Hypothesis and primary metric", true],
                ["Unit of randomisation and sample size", true],
                ["Guardrail metrics", true],
                ["A promise that the variant will win", false],
              ],
              "A design states what will be measured and how, not the expected winner.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Asked to find users with at least 5 consecutive active days, which approach fits?",
          ["Gaps and islands: date minus ROW_NUMBER over distinct dates, grouped, with COUNT(*) >= 5", "A simple GROUP BY user with COUNT(*) >= 5", "A CROSS JOIN of all dates", "ORDER BY date LIMIT 5"],
          "Counting all active days ignores whether they are consecutive.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "showcasing-your-work",
      title: "Showcasing your work",
      summary: "Take-home assignments and portfolio presentations.",
      lessons: [
        {
          slug: "take-home-assignments",
          title: "Excelling at take-home assignments",
          summary: "Deliver a clear, correct and well-scoped analysis under time limits.",
          minutes: 14,
          content: {
            objectives: [
              "Plan a take-home assignment within the suggested time",
              "Structure the deliverable around an executive summary",
              "Show data checks, assumptions and limitations",
            ],
            explanation: [
              "Take-home assignments test how you work: whether you understand the question, check the data, reach sensible conclusions and communicate them. A clear, well-checked answer to the main question beats an exhaustive analysis of everything.",
              "Read the brief twice and list the explicit questions. If something is ambiguous, ask the recruiter; if you cannot, state your assumption at the top. Respect the suggested time; reviewers notice when submissions are scoped sensibly.",
              "Start with data checks: row counts, duplicates, missing values, date ranges and obvious errors. Mention what you found and how you handled it. Many assignments contain deliberate data issues.",
              "Structure the deliverable: an executive summary with the answer and recommendation in a few bullets, then supporting analysis with a small number of clear charts with action titles, then methods, assumptions and limitations, then next steps. Put code or queries in an appendix or a clean, commented notebook that runs top to bottom.",
              "Before submitting, reread the brief and check every question is answered, numbers in the summary match the analysis, charts are labelled and the files open correctly.",
            ],
            keyTerms: [
              { term: "Executive summary", definition: "A short opening section that gives the answer, key evidence and recommendation." },
              { term: "Assumption", definition: "A stated belief used to proceed when information is missing." },
              { term: "Limitation", definition: "A known weakness of the data or method that could affect conclusions." },
            ],
            examples: [
              {
                title: "An executive summary",
                note: "\"1. Repeat purchase rate fell from 34% to 29% between Q1 and Q3, driven by first-time buyers from paid social (−11 points). 2. Customers whose first order arrived late were 40% less likely to reorder. 3. Recommendation: prioritise delivery reliability for first orders and review paid social targeting. Data note: 1.2% of orders had missing delivery dates and were excluded.\"",
              },
            ],
            scenario: {
              title: "Two submissions",
              body: "Candidate A sends 30 charts and a 2,000-line notebook. Candidate B sends a two-page summary answering the three questions, four charts, a list of data issues found and a clean notebook. The hiring team, who review many submissions, advance Candidate B: the work is easier to trust and shows judgement.",
            },
            mistakes: [
              { mistake: "Answering questions that were not asked while skipping ones that were.", fix: "List the brief's questions and check each is answered." },
              { mistake: "Ignoring data quality.", fix: "Show your checks and how issues were handled." },
              { mistake: "Submitting a notebook that does not run from top to bottom.", fix: "Restart and run all before submitting." },
            ],
            practice: [
              {
                title: "Plan the time",
                prompt: "A take-home suggests 4 hours: analyse a year of e-commerce orders and recommend how to increase repeat purchases. Draft a time plan.",
                difficulty: "Easy",
                solution: "30 min: read the brief, list questions and assumptions. 45 min: data checks and cleaning. 90 min: analysis (repeat rate trend, cohorts, drivers by channel, product and delivery). 45 min: write the summary, charts and recommendations. 30 min: review, tidy notebook, final checks.",
                explanation: "The plan saves real time for communication and review, which are often rushed.",
              },
            ],
            interview: [
              {
                q: "Walk me through your take-home submission.",
                a: "I would start with the question and my headline answer, then show the two or three pieces of evidence that support it, mention the data issues I found and how I handled them, state key assumptions and limitations, and finish with what I would do next with more time or data.",
              },
            ],
            summary: [
              "Answer the questions asked, within the suggested time.",
              "Lead with an executive summary; show data checks and assumptions.",
              "Review everything before submitting.",
            ],
          },
          quiz: [
            mc(
              "What should come first in a take-home deliverable?",
              ["An executive summary with the answer and recommendation", "The full code", "Every chart you produced", "A description of the tools used"],
              "Reviewers want the answer first, then the evidence.",
            ),
            mc(
              "The brief is ambiguous about whether to include refunded orders, and you cannot ask. What do you do?",
              ["State your assumption clearly and, if quick, show the effect of the alternative", "Ignore the issue", "Exclude the assignment's main question", "Make up a new definition without mentioning it"],
              "Explicit assumptions show judgement and let reviewers follow your reasoning.",
              { type: "scenario" },
            ),
            tf("Mentioning data quality issues you found strengthens a take-home submission.", true, "It shows you check data before drawing conclusions."),
          ],
        },
        {
          slug: "portfolio-presentations",
          title: "Presenting portfolio projects",
          summary: "Explain your projects so interviewers see impact and judgement.",
          minutes: 13,
          content: {
            objectives: [
              "Structure a project walkthrough around problem, approach, result and reflection",
              "Quantify impact honestly",
              "Prepare for follow-up questions on method and trade-offs",
            ],
            explanation: [
              "Portfolio and project discussions show how you think. Choose two or three projects that demonstrate different skills, such as one SQL-heavy analysis, one dashboard and one experiment or model, ideally with a real business question.",
              "Use a simple structure: the problem and why it mattered, the data and your approach, the result and its impact, and what you would do differently. Keep the first pass to about three minutes, then let the interviewer dig in.",
              "Quantify impact honestly. \"The dashboard reduced weekly reporting time from 6 hours to 30 minutes\" is concrete. If it was a personal or course project, say so and describe the potential impact without inventing results. Interviewers respect honesty and quickly spot inflated claims.",
              "Prepare for follow-ups: why that method, what alternatives you considered, how you validated the data, what the limitations are, and what you would do with more time. Have the key numbers ready.",
              "Make your portfolio easy to review: a short summary for each project, clear visuals, links to code with a README, and no confidential employer data. Use public or synthetic datasets for portfolio versions of work projects.",
            ],
            keyTerms: [
              { term: "Impact", definition: "The measurable effect of your work on a decision, cost, revenue, time or quality." },
              { term: "Reflection", definition: "What you learned and what you would change, showing judgement and growth." },
              { term: "Synthetic data", definition: "Artificially generated data with realistic structure, used when real data cannot be shared." },
            ],
            examples: [
              {
                title: "A three-minute walkthrough",
                note: "\"A subscription box company was losing 9% of customers a month. I combined order, support and survey data in SQL to compare churned and retained customers. Customers whose first box arrived late churned at nearly twice the rate. The ops team prioritised first-box delivery and churn fell to 7.5% over the next quarter; other changes also happened, so I'd attribute part of that to this. With more time I'd have set up a holdout to measure the effect directly.\"",
              },
            ],
            scenario: {
              title: "The follow-up question",
              body: "An interviewer asks why the candidate used a median rather than a mean in their delivery analysis. The candidate explains that delivery times were right-skewed with a few very late deliveries, shows the histogram from their portfolio and notes they reported the 90th percentile as well for the operations team.",
            },
            mistakes: [
              { mistake: "Describing tools instead of the business problem.", fix: "Start with the problem and why it mattered." },
              { mistake: "Overstating impact or claiming sole credit for team results.", fix: "Be precise about your contribution and the evidence for impact." },
              { mistake: "Publishing confidential company data in a portfolio.", fix: "Use public or synthetic data and describe the original context in general terms." },
            ],
            practice: [
              {
                title: "Rewrite a project description",
                prompt: "Improve: \"Built a Power BI dashboard using DAX and Power Query with lots of visuals.\"",
                difficulty: "Easy",
                solution: "\"Built a Power BI sales dashboard for 12 regional managers that replaced a manual weekly Excel report. I modelled the data as a star schema and wrote DAX measures for target attainment and year-over-year growth. It cut reporting time from about 5 hours to 20 minutes a week and is used in the Monday sales meeting.\"",
                explanation: "It states the audience, problem, approach and a concrete, honest result.",
              },
            ],
            interview: [
              {
                q: "Tell me about a project you're proud of.",
                a: "I would pick a project with a clear business question, explain why it mattered, outline my approach and the key data decisions, give the result and its measurable impact with an honest note on attribution, and say what I learned or would do differently.",
              },
            ],
            summary: [
              "Choose two or three projects that show different skills.",
              "Problem, approach, result, reflection; quantify impact honestly.",
              "Prepare for method questions and never share confidential data.",
            ],
          },
          quiz: [
            mc(
              "Which project description is strongest?",
              [
                "Reduced monthly report preparation from 2 days to 2 hours by automating the SQL pipeline used by finance",
                "Used SQL, Python and Excel",
                "Made many charts for a company",
                "Worked on data",
              ],
              "It states the problem, action and a concrete result.",
            ),
            mc(
              "Your portfolio project was based on your employer's customer data. What should you do?",
              ["Recreate it with public or synthetic data and describe the context generally", "Publish the original data", "Publish it but remove the company logo", "Avoid mentioning the project at all"],
              "Never share confidential data; a recreated version shows the same skills.",
              { type: "scenario" },
            ),
            tf("If a result was influenced by several changes at once, you should say so when describing your impact.", true, "Honest attribution builds credibility."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "In a final-round presentation, a panel member challenges your method. What is the best response?",
          ["Acknowledge the point, explain your reasoning and its limits, and say how you would test the alternative", "Insist your method is correct", "Change the topic", "Agree and abandon your conclusions"],
          "Showing reasoning and openness to alternatives demonstrates senior judgement.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
