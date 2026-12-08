import { mc, tf, type CourseSeed } from "../seed-types";

export const analyticsFundamentals: CourseSeed[] = [
  {
    slug: "analytics-foundations",
    title: "Analytics Foundations",
    level: "beginner",
    summary: "What analysts do, how they frame questions and how they judge whether data can be trusted.",
    description:
      "Start here if you are new to data. You will learn the analytics workflow from question to recommendation, the main kinds of data and analysis, and the quality checks every analyst runs before trusting a number.",
    modules: [
      {
        slug: "analyst-role",
        title: "The analyst's job",
        summary: "The workflow, the four types of analytics and how to turn a vague request into a question you can answer.",
        lessons: [
          {
            slug: "what-analysts-do",
            title: "What a data analyst does",
            summary: "The analytics workflow from business question to recommendation.",
            minutes: 10,
            content: {
              objectives: ["Describe the stages of the analytics workflow", "Explain how an analyst's work supports a business decision", "Name the tools analysts use at each stage"],
              explanation: [
                "A data analyst helps people make better decisions by finding, preparing and interpreting data. The output is rarely just a chart: it is an answer to a business question, with enough evidence that someone can act on it.",
                "Most analysis follows the same loop. You clarify the question, collect the data, clean and prepare it, analyse it, and communicate what you found. The loop repeats, because a good answer usually raises a sharper question.",
                "Tools change from team to team, but the stages do not. Spreadsheets and SQL are used for collecting and preparing data, Python or R for heavier analysis, and Power BI or Tableau for sharing results.",
              ],
              keyTerms: [
                { term: "Stakeholder", definition: "A person who asked for the analysis or will act on it, such as a sales manager." },
                { term: "Analytics workflow", definition: "The repeated cycle of ask, collect, clean, analyse and communicate." },
                { term: "Insight", definition: "A finding that changes what someone understands or decides, not just a number." },
              ],
              steps: [
                { title: "Ask", body: "Agree on the decision the analysis supports and how success will be measured." },
                { title: "Collect", body: "Find where the data lives and extract the rows and columns you need." },
                { title: "Clean", body: "Fix types, remove duplicates, handle missing values and document what you changed." },
                { title: "Analyse", body: "Summarise, compare and test patterns that answer the question." },
                { title: "Communicate", body: "Lead with the answer, show the evidence and state the limitations." },
              ],
              scenario: {
                title: "Why did online orders fall?",
                body: "A retail manager says online orders dropped last month. An analyst first asks which metric fell (order count or revenue), compared with what (last month or the same month last year), and for which regions. Only then do they pull order data, check that the drop is not a tracking bug, and break it down by channel and region.",
              },
              mistakes: [
                { mistake: "Starting to build charts before the question is clear.", fix: "Write the question and the decision it supports in one sentence first." },
                { mistake: "Presenting every finding with equal weight.", fix: "Lead with the one finding that answers the question; move the rest to an appendix." },
              ],
              summary: ["Analysts exist to support decisions.", "The workflow is ask, collect, clean, analyse, communicate, and it repeats.", "Tools differ by team; the stages do not."],
            },
            quiz: [
              mc(
                "Which stage of the analytics workflow should come first?",
                ["Clarifying the business question", "Building a dashboard", "Cleaning the data", "Choosing a chart type"],
                "Without a clear question you cannot know which data to collect or what a useful answer looks like.",
              ),
              {
                type: "multiple",
                prompt: "Which of these are part of cleaning data? Select all that apply.",
                options: [
                  { label: "Removing duplicate rows", correct: true },
                  { label: "Fixing columns stored with the wrong type", correct: true },
                  { label: "Presenting results to the leadership team" },
                  { label: "Deciding how to handle missing values", correct: true },
                ],
                explanation: "Cleaning prepares data so the analysis is trustworthy. Presenting results belongs to the communicate stage.",
              },
              tf(
                "An insight is any number that appears in a report.",
                false,
                "An insight changes what someone understands or decides. A number on its own, without context or comparison, usually is not one.",
              ),
            ],
          },
          {
            slug: "types-of-analytics",
            title: "Descriptive, diagnostic, predictive and prescriptive",
            summary: "The four types of analytics and the questions each one answers.",
            minutes: 9,
            content: {
              objectives: ["Distinguish the four types of analytics", "Match a business question to the right type", "Explain why most analyst work is descriptive and diagnostic"],
              explanation: [
                "Analytics is often grouped into four types by the question it answers. Descriptive analytics asks what happened. Diagnostic analytics asks why it happened. Predictive analytics asks what is likely to happen. Prescriptive analytics asks what we should do about it.",
                "The types build on each other. You cannot explain a drop in sales you have not measured, and a forecast is only useful if someone knows what to do with it.",
                "Most day-to-day analyst work is descriptive and diagnostic: reporting KPIs and investigating changes. Predictive and prescriptive work often involves data scientists, but analysts contribute the business context and the clean data those models need.",
              ],
              keyTerms: [
                { term: "Descriptive analytics", definition: "Summarises what happened, for example monthly revenue by region." },
                { term: "Diagnostic analytics", definition: "Explains why something happened, for example which product drove a drop." },
                { term: "Predictive analytics", definition: "Estimates what is likely to happen, for example next quarter's demand." },
                { term: "Prescriptive analytics", definition: "Recommends an action, for example how much stock to reorder." },
              ],
              examples: [
                { title: "Descriptive", note: "Revenue was 1.2M last quarter, down 8% on the quarter before." },
                { title: "Diagnostic", note: "The drop came almost entirely from the North region after a competitor opened two stores." },
                { title: "Predictive", note: "If the trend continues, North revenue will fall a further 5% next quarter." },
                { title: "Prescriptive", note: "A targeted loyalty offer in the North is expected to recover about half of the loss." },
              ],
              mistakes: [{ mistake: "Jumping to prediction before describing the data.", fix: "Always establish the baseline first; forecasts built on unchecked data inherit its errors." }],
              summary: ["What happened, why, what next, what to do.", "Each type relies on the one before it.", "Analysts spend most time on descriptive and diagnostic work."],
            },
            quiz: [
              mc(
                "A manager asks: \"Why did customer complaints double in March?\" Which type of analytics answers this?",
                ["Diagnostic", "Descriptive", "Predictive", "Prescriptive"],
                "\"Why\" questions are diagnostic. Descriptive work would only confirm that complaints doubled.",
                { type: "scenario" },
              ),
              mc(
                "Which statement is an example of predictive analytics?",
                ["Based on current trends, we expect 12,000 sign-ups next month", "We had 10,400 sign-ups last month", "Sign-ups fell because the landing page broke", "We should increase ad spend by 10%"],
                "Predictive analytics estimates a future value. The others describe, diagnose or prescribe.",
              ),
              tf(
                "Prescriptive analytics recommends an action to take.",
                true,
                "Prescriptive analytics goes beyond forecasting to suggest what to do, such as how much stock to reorder.",
              ),
            ],
          },
          {
            slug: "framing-questions",
            title: "Turning requests into answerable questions",
            summary: "Make vague requests specific, measurable and tied to a decision.",
            minutes: 11,
            content: {
              objectives: ["Rewrite a vague request as a specific, measurable question", "Identify the decision and the metric behind a request", "Agree scope before starting analysis"],
              explanation: [
                "Requests often arrive vague: \"Can you look at sales?\" A good analyst turns that into a question with a metric, a comparison, a time frame and a decision attached.",
                "A useful test is the SMART check: is the question Specific, Measurable, Action-oriented, Relevant and Time-bound? \"How did weekly revenue for the new product line compare with the forecast in the eight weeks after launch, and should we extend the promotion?\" passes. \"How are sales?\" does not.",
                "Ask the stakeholder what they will do differently depending on the answer. If no answer would change their decision, the analysis may not be worth doing yet.",
              ],
              keyTerms: [
                { term: "Metric", definition: "A number you measure, such as revenue, conversion rate or churn." },
                { term: "Scope", definition: "What is in and out of the analysis: time period, regions, products, customers." },
                { term: "SMART question", definition: "Specific, Measurable, Action-oriented, Relevant and Time-bound." },
              ],
              steps: [
                { title: "Find the decision", body: "Ask what will happen differently depending on the answer." },
                { title: "Pick the metric", body: "Agree exactly how the outcome is measured, including its definition." },
                { title: "Add a comparison", body: "Compared with what: a target, last period, another group?" },
                { title: "Set the scope", body: "Fix the time period, segments and any exclusions in writing." },
              ],
              scenario: {
                title: "From \"look at churn\" to a real question",
                body: "Request: \"Can you look at churn?\" After two questions to the stakeholder it becomes: \"What share of customers who joined in Q1 cancelled within 90 days, how does that compare with Q4, and which plan type had the largest increase? The answer decides whether we change onboarding for that plan.\"",
              },
              mistakes: [
                { mistake: "Accepting a metric name without its definition.", fix: "Ask how the metric is calculated; \"active user\" can mean very different things." },
                { mistake: "Leaving scope implied.", fix: "Confirm dates, segments and exclusions in a short written note before starting." },
              ],
              interview: [{ q: "A stakeholder asks you to \"analyse sales\". What do you do first?", a: "Ask what decision the analysis supports, which metric matters, compared with what, and for which period, then confirm the scope in writing before pulling data." }],
              summary: ["Every analysis needs a decision, a metric, a comparison and a scope.", "Use the SMART check to sharpen questions.", "Write the agreed question down before you start."],
            },
            quiz: [
              mc(
                "Which question is the most specific and answerable?",
                [
                  "How did the conversion rate on the new checkout page compare with the old page over the last 30 days?",
                  "How is the website doing?",
                  "Are customers happy?",
                  "What do the numbers say about sales?",
                ],
                "It names a metric (conversion rate), a comparison (old vs new page) and a time frame (30 days).",
              ),
              mc(
                "A stakeholder asks for a churn analysis. Which follow-up question is most useful before you start?",
                ["What will you decide differently depending on the result?", "Which chart colours do you prefer?", "Should I use Excel or Python?", "How many slides do you want?"],
                "Knowing the decision tells you which metric, segments and level of detail actually matter.",
                { type: "business_case" },
              ),
              tf("Agreeing scope in writing before starting analysis helps avoid rework.", true, "Written scope prevents misunderstandings about dates, segments and definitions that would otherwise surface late."),
            ],
          },
        ],
      },
      {
        slug: "working-with-data",
        title: "Working with data",
        summary: "Data types, structure, quality checks and the basics of KPIs.",
        lessons: [
          {
            slug: "data-types-and-structure",
            title: "Data types and tidy tables",
            summary: "Numeric, categorical and date data, and why one row per observation matters.",
            minutes: 10,
            content: {
              objectives: ["Classify columns as numeric, categorical, date or text", "Recognise a tidy table", "Explain why wrong data types cause wrong answers"],
              explanation: [
                "Every column has a type, and the type decides what you can do with it. You can sum numeric columns, group by categorical ones and sort or bucket dates. Text such as free-form comments needs different handling.",
                "Numbers are not always numeric data. A postcode or a customer ID looks like a number, but adding two of them is meaningless, so treat them as categorical.",
                "Analysis is easiest when a table is tidy: each row is one observation, each column is one variable, and each cell holds one value. A sales table with one row per order line and columns for date, product, quantity and price is tidy. A sheet with a column per month is not, because the month is a variable hiding in the column headers.",
              ],
              keyTerms: [
                { term: "Numeric", definition: "Quantities you can do arithmetic on, such as price or quantity." },
                { term: "Categorical", definition: "Labels that group rows, such as region, product category or customer ID." },
                { term: "Tidy data", definition: "One row per observation, one column per variable, one value per cell." },
                { term: "Grain", definition: "What a single row represents, for example one order line or one customer per day." },
              ],
              examples: [
                { title: "Not tidy", code: "Product | Jan | Feb | Mar\nTea     | 120 | 135 | 128", note: "Months are stored as column headers, so you cannot easily filter or chart by month." },
                { title: "Tidy", code: "Product | Month | Units\nTea     | Jan   | 120\nTea     | Feb   | 135\nTea     | Mar   | 128", note: "Month is now a column, so grouping, filtering and charting all work." },
              ],
              mistakes: [
                { mistake: "Summing an ID column.", fix: "Store IDs as text or categories so they cannot be aggregated by accident." },
                { mistake: "Not knowing the table's grain.", fix: "State what one row means before joining or aggregating, or you may double count." },
              ],
              summary: ["Column type decides which operations make sense.", "Numbers like IDs and postcodes are categorical.", "Tidy tables have one row per observation and one column per variable."],
            },
            quiz: [
              mc("Which column should be treated as categorical, not numeric?", ["Customer ID", "Order value", "Quantity", "Discount amount"], "Customer IDs label customers. Adding or averaging them is meaningless."),
              mc(
                "A sheet has one column per month (Jan, Feb, Mar) and one row per product. What is the main problem for analysis?",
                ["The month variable is stored in the column headers", "There are too many rows", "Products should be numeric", "Nothing, this is tidy data"],
                "Tidy data has one column per variable. Here month is spread across headers, so it should be one Month column with a Units column.",
                { type: "scenario" },
              ),
              tf("The grain of a table describes what a single row represents.", true, "Knowing the grain, for example one row per order line, prevents double counting when you join or aggregate."),
            ],
          },
          {
            slug: "data-quality",
            title: "Checking data quality",
            summary: "The checks to run before you trust a number.",
            minutes: 12,
            content: {
              objectives: ["Name the main dimensions of data quality", "Run basic checks for duplicates, missing values and outliers", "Decide how to handle problems and document the choice"],
              explanation: [
                "Bad data produces confident, wrong answers. Before analysis, check the data for completeness (are values missing?), uniqueness (are rows duplicated?), validity (are values in the allowed range and format?), consistency (do sources agree?) and timeliness (is it up to date?).",
                "Start with simple counts: total rows, distinct IDs, the number of blanks per column, and the minimum and maximum of each numeric column. Many problems show up immediately, such as negative quantities, dates in the future or twice as many orders as expected.",
                "Not every problem should be \"fixed\". A missing discount may genuinely mean no discount, while a missing order date may make the row unusable. Decide per column, and write down what you changed so others can trust and reproduce your work.",
              ],
              keyTerms: [
                { term: "Completeness", definition: "Whether required values are present." },
                { term: "Validity", definition: "Whether values follow the rules, such as a date format or an allowed range." },
                { term: "Outlier", definition: "A value far from the rest. It may be an error or a real, important event." },
                { term: "Data dictionary", definition: "A document that defines each column, its type and its allowed values." },
              ],
              steps: [
                { title: "Count", body: "Compare total rows with distinct keys to find duplicates." },
                { title: "Profile", body: "Check blanks, minimums, maximums and the most common values per column." },
                { title: "Reconcile", body: "Compare a total with a trusted source, such as finance's monthly revenue." },
                { title: "Document", body: "Record each problem, how you handled it and how many rows it affected." },
              ],
              scenario: {
                title: "A suspicious spike",
                body: "Revenue for one day is ten times the normal level. Before reporting record sales, the analyst checks the rows: the same 400 orders appear twice because a data load ran twice. Removing the duplicates brings the day back in line, and the analyst reports the load issue to the data engineering team.",
              },
              mistakes: [
                { mistake: "Deleting every outlier automatically.", fix: "Investigate first; a large order from a new client is real and important." },
                { mistake: "Replacing all blanks with zero.", fix: "Zero and unknown are different. Choose per column and document it." },
              ],
              summary: ["Check completeness, uniqueness, validity, consistency and timeliness.", "Simple counts and min/max catch most problems.", "Handle issues deliberately and document every change."],
            },
            quiz: [
              mc(
                "An orders table has 10,000 rows but only 9,600 distinct order IDs, and each order should appear once. What does this most likely indicate?",
                ["Duplicate rows", "Missing values", "An outlier", "A data type error"],
                "More rows than distinct keys, when each key should appear once, points to duplicates.",
                { type: "scenario" },
              ),
              tf("Every outlier is an error and should be removed.", false, "Outliers can be real, important events such as a large new client. Investigate before removing anything."),
              {
                type: "multiple",
                prompt: "Which are good first checks on a new dataset? Select all that apply.",
                options: [
                  { label: "Count rows and distinct IDs", correct: true },
                  { label: "Check the min and max of numeric columns", correct: true },
                  { label: "Count blanks in each column", correct: true },
                  { label: "Build the final dashboard" },
                ],
                explanation: "Counting, profiling ranges and counting blanks are fast checks that surface most quality issues before analysis.",
              },
            ],
          },
          {
            slug: "metrics-and-kpis",
            title: "Metrics and KPIs",
            summary: "Choose and define the numbers that track business performance.",
            minutes: 10,
            content: {
              objectives: ["Explain the difference between a metric and a KPI", "Write a clear metric definition", "Recognise vanity metrics"],
              explanation: [
                "A metric is any number you measure. A key performance indicator (KPI) is a metric the business has chosen to track progress towards a goal, usually with a target. Every KPI is a metric, but most metrics are not KPIs.",
                "A KPI is only useful if everyone calculates it the same way. Write down the formula, the filters, the time grain and the data source. \"Conversion rate = orders ÷ sessions, website only, daily, excluding internal traffic\" leaves little room for argument.",
                "Beware vanity metrics: numbers that look good but do not connect to a decision, such as total page views or cumulative sign-ups that can only go up. Prefer rates and ratios that can move in both directions and that someone can influence.",
              ],
              keyTerms: [
                { term: "KPI", definition: "A metric chosen to track progress toward a business goal, usually with a target." },
                { term: "Leading indicator", definition: "A metric that tends to move before the outcome, such as trial sign-ups before revenue." },
                { term: "Lagging indicator", definition: "A metric that reports an outcome after it happens, such as quarterly revenue." },
                { term: "Vanity metric", definition: "A number that looks impressive but does not inform a decision." },
              ],
              examples: [
                { title: "Average order value", code: "AOV = total revenue ÷ number of orders", note: "If revenue is 50,000 from 1,250 orders, AOV is 40." },
                { title: "Conversion rate", code: "Conversion rate = orders ÷ sessions", note: "300 orders from 12,000 sessions is a 2.5% conversion rate." },
              ],
              mistakes: [
                { mistake: "Reporting cumulative totals as a sign of growth.", fix: "Show period-over-period values or rates so declines are visible." },
                { mistake: "Two teams using different definitions of the same KPI.", fix: "Publish one written definition and calculate it in one shared place." },
              ],
              summary: ["Every KPI is a metric tied to a goal and target.", "Define formula, filters, grain and source.", "Prefer actionable rates over vanity totals."],
            },
            quiz: [
              mc(
                "A store had 50,000 in revenue from 1,250 orders. What is the average order value?",
                ["40", "25", "62.5", "1,250"],
                "Average order value = revenue ÷ orders = 50,000 ÷ 1,250 = 40.",
                { type: "output_prediction" },
              ),
              mc(
                "Which of these is most likely a vanity metric?",
                ["Total cumulative app downloads since launch", "Weekly active users", "Monthly churn rate", "Conversion rate from trial to paid"],
                "A cumulative total can only go up, so it hides declines and rarely drives a decision.",
              ),
              tf("Every metric a company tracks is a KPI.", false, "A KPI is a metric the business has chosen to track a goal, usually with a target. Most metrics are not KPIs."),
            ],
          },
        ],
        chapterQuestions: [
          mc(
            "Website sessions rose 20% but orders stayed flat. What happened to the conversion rate?",
            ["It fell", "It rose", "It stayed the same", "It cannot change if orders are flat"],
            "Conversion rate = orders ÷ sessions. A larger denominator with the same numerator gives a lower rate.",
            { type: "output_prediction", topic: "Metrics and KPIs" },
          ),
        ],
      },
    ],
  },
];
