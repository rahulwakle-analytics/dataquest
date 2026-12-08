import { mc, ms, tf, type CourseSeed } from "../seed-types";

/** Intermediate analytics fundamentals: running real analysis projects. */
export const analyticsIntermediate: CourseSeed = {
  slug: "analytics-in-practice",
  title: "Analytics in Practice",
  level: "intermediate",
  summary: "Gather requirements, explore data, diagnose metric changes and make work reproducible.",
  description:
    "The everyday craft of an analyst beyond tools: turning a vague request into a clear brief, exploring a new dataset systematically, explaining why a metric moved, and leaving work that someone else can rerun and trust.",
  modules: [
    {
      slug: "from-request-to-insight",
      title: "From request to insight",
      summary: "Clarify the question, then explore the data with purpose.",
      lessons: [
        {
          slug: "requirements-gathering",
          title: "Gathering requirements from stakeholders",
          summary: "Turn \"can you pull some numbers?\" into a brief you can deliver.",
          minutes: 13,
          content: {
            objectives: [
              "Ask questions that uncover the decision behind a request",
              "Write a one-page analysis brief",
              "Agree scope, definitions and deadlines before starting",
            ],
            explanation: [
              "Requests often arrive as a solution (\"I need a dashboard of orders by day\") rather than a problem. Before building, find the decision: what will you do differently depending on the answer? The answer often changes what you build, and sometimes shows a dashboard is not needed at all.",
              "Useful questions: What decision does this support, and who makes it? What do you expect to see, and what would surprise you? How will you measure success? By when is it needed, and what happens if it is late? Are there definitions we must use, such as an agreed definition of active customer?",
              "Summarise the answers in a short brief: background, the business question, the decision it supports, metrics and definitions, scope (time period, segments, what is excluded), data sources, deliverable and deadline. Send it back and get agreement. It takes ten minutes and prevents days of rework.",
              "Agree how uncertain the answer can be. A directional answer by Friday is often more valuable than a precise one in a month. Say what level of confidence the timeline allows.",
            ],
            keyTerms: [
              { term: "Analysis brief", definition: "A short written agreement on the question, decision, metrics, scope, deliverable and deadline of a piece of analysis." },
              { term: "Scope", definition: "What is included in and excluded from the analysis." },
              { term: "Stakeholder", definition: "A person who requests, uses or is affected by the analysis." },
            ],
            examples: [
              {
                title: "From request to brief",
                note: "Request: \"Can I get weekly sign-ups by channel?\" After questions: the marketing lead must decide by the 15th whether to move £50k from paid social to search. Brief: compare cost per activated customer by channel over the last two quarters, using the agreed activation definition, delivered as a one-page summary with a recommendation by the 12th.",
              },
            ],
            scenario: {
              title: "The dashboard that wasn't needed",
              body: "A regional manager asks for a daily stock dashboard. Through questions, the analyst learns the real issue is three stores running out of best-sellers on weekends. A simple automated alert when stock of the top 50 products falls below two days of sales solves the problem in a day, instead of a dashboard that would take two weeks.",
            },
            mistakes: [
              { mistake: "Starting work straight from the first message.", fix: "Ask about the decision, the audience and the deadline first." },
              { mistake: "Leaving metric definitions implicit.", fix: "Write the definitions into the brief and get agreement." },
              { mistake: "Accepting unlimited scope.", fix: "State what is out of scope; add it later if there is time." },
            ],
            practice: [
              {
                title: "Write three questions",
                prompt: "A product manager writes: \"Can you tell me how the new onboarding flow is doing?\" Write three questions you would ask before starting.",
                difficulty: "Easy",
                solution: "1. What decision depends on this, for example keeping, changing or rolling back the flow? 2. What does \"doing well\" mean: completion rate, activation within 7 days, or retention? 3. When do you need the answer, and is there a comparison group or a before period we should use?",
                explanation: "The questions uncover the decision, the success metric and the time frame and method.",
              },
            ],
            interview: [
              {
                q: "How do you handle a vague request from a stakeholder?",
                a: "I ask what decision the analysis supports, who makes it, how success is measured and when it is needed. I write a short brief with the question, metrics, scope and deliverable, and confirm it with the stakeholder before starting, so we agree on what done looks like.",
              },
            ],
            summary: [
              "Find the decision behind the request.",
              "Write and agree a one-page brief.",
              "Agree scope, definitions, deadline and the level of certainty needed.",
            ],
          },
          quiz: [
            mc(
              "What is the most useful first question to ask about a new analysis request?",
              ["What decision will this support?", "Which chart type do you like?", "Can I use Python?", "How many rows of data are there?"],
              "The decision determines the question, metrics and deliverable.",
            ),
            ms(
              "Which items belong in an analysis brief?",
              [
                ["The business question and the decision it supports", true],
                ["Metric definitions and scope", true],
                ["Deliverable and deadline", true],
                ["The analyst's favourite tool", false],
              ],
              "A brief records what will be answered, how, and by when.",
            ),
            tf("A quick directional answer can be more valuable than a precise answer that arrives after the decision is made.", true, "Timeliness is part of an analysis's value."),
          ],
        },
        {
          slug: "exploratory-data-analysis",
          title: "Exploratory data analysis",
          summary: "Get to know a new dataset systematically before analysing it.",
          minutes: 14,
          content: {
            objectives: [
              "Follow a repeatable checklist for exploring a new dataset",
              "Use distributions, breakdowns and time trends to find patterns and problems",
              "Record questions and assumptions as you explore",
            ],
            explanation: [
              "Exploratory data analysis (EDA) is the work of understanding a dataset before drawing conclusions from it. It protects you from analysing data that is incomplete, duplicated or misunderstood.",
              "Start with structure: how many rows and columns, what one row represents (its grain), the key columns, the date range and the data types. Confirm the grain: if you expect one row per order but find several, ask why.",
              "Then look at each important column: missing values, distinct values, the minimum and maximum, and a histogram or frequency table. Impossible values (negative ages, future dates), unexpected categories (\"N/A\", \"test\") and suspicious spikes all show up here.",
              "Next, look at the data over time and across key segments. A line chart of daily row counts reveals missing days, sudden jumps from system changes or duplicated loads. Breakdowns by region, product or channel reveal where most of the volume sits.",
              "Keep a running list of findings, questions and assumptions. Some you can answer yourself; others need the data owner. These notes become the data caveats in your final report.",
            ],
            keyTerms: [
              { term: "EDA", definition: "Exploratory data analysis: summarising and visualising a dataset to understand it before formal analysis." },
              { term: "Grain", definition: "What a single row in a table represents." },
              { term: "Data profiling", definition: "Summarising each column's completeness, distinct values and ranges." },
            ],
            steps: [
              { title: "Structure", body: "Rows, columns, grain, keys, date range and types." },
              { title: "Columns", body: "Missing values, distinct values, ranges and distributions." },
              { title: "Time", body: "Daily counts and totals to spot gaps, spikes and changes." },
              { title: "Segments", body: "Breakdowns by the main dimensions." },
              { title: "Notes", body: "Record findings, questions and assumptions." },
            ],
            examples: [
              {
                title: "A gap that changed the answer",
                note: "A daily count of web sessions shows a drop to almost zero for four days in March. The tracking team confirms a tagging bug. The analyst excludes those days from conversion-rate trends and notes it in the report, avoiding a false \"March conversion spike\".",
              },
            ],
            scenario: {
              title: "Joining a new team",
              body: "A new analyst receives a customer table with 2.3 million rows. EDA shows 2.1 million distinct customer IDs, 4% of birth dates set to 1900-01-01 (a system default), and a jump in sign-ups on one day from a bulk import of old records. Each finding is documented, and the team adds the default-date rule to its data dictionary.",
            },
            mistakes: [
              { mistake: "Jumping straight into analysis without checking the grain.", fix: "Confirm what one row represents and whether keys are unique." },
              { mistake: "Treating placeholder values such as 1900-01-01 or 999 as real.", fix: "Identify placeholders in profiling and treat them as missing." },
              { mistake: "Not writing down assumptions.", fix: "Keep a log of findings and assumptions; it becomes your caveats section." },
            ],
            practice: [
              {
                title: "Plan the EDA",
                prompt: "You receive a table of 18 months of support tickets. List five checks you would run before analysing resolution times.",
                difficulty: "Medium",
                solution: "1. Confirm one row per ticket and that ticket IDs are unique. 2. Check missing and impossible values in created and resolved timestamps (resolved before created, future dates). 3. Plot daily ticket counts for gaps or spikes. 4. Look at the distribution of resolution time, including very long or zero durations. 5. Break down by channel, category and status, including unresolved tickets.",
                explanation: "Each check targets a common problem that would distort resolution-time results.",
              },
            ],
            interview: [
              {
                q: "What do you do first with a dataset you have never seen?",
                a: "I check its structure and grain, then profile the important columns for missing values, ranges and unexpected categories. I plot counts over time to find gaps or spikes and break the data down by key segments. I record what I find and confirm unclear points with the data owner before analysing.",
              },
            ],
            summary: [
              "EDA comes before conclusions.",
              "Check grain, columns, time patterns and segments.",
              "Record findings and assumptions as you go.",
            ],
          },
          quiz: [
            mc(
              "Which check would most quickly reveal missing days of data?",
              ["A line chart of daily row counts", "The average of a numeric column", "The number of columns", "A pie chart of categories"],
              "Daily counts show gaps and spikes over time.",
            ),
            mc(
              "Many customers have a birth date of 1900-01-01. What is the most likely cause?",
              ["A system default used when the value was unknown", "Many customers are over 120 years old", "A time-zone error", "A correct value"],
              "Placeholder defaults are common; treat them as missing.",
              { type: "scenario" },
            ),
            tf("The grain of a table describes what one row represents.", true, "Knowing the grain prevents double counting."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A stakeholder asks for \"all the data on returns\" by tomorrow. What is the best response?",
          ["Ask what decision it supports and agree a focused brief", "Export every returns table", "Say it cannot be done", "Build a full dashboard overnight"],
          "Clarifying the decision leads to a focused, deliverable answer.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "diagnosis-and-reproducibility",
      title: "Diagnosis and reproducibility",
      summary: "Explain metric changes and make your work repeatable.",
      lessons: [
        {
          slug: "diagnosing-metric-changes",
          title: "Diagnosing why a metric changed",
          summary: "A structured approach to \"why did this number drop?\"",
          minutes: 15,
          content: {
            objectives: [
              "Check data issues before business explanations",
              "Decompose a metric into its drivers",
              "Segment a change to find where it is concentrated",
            ],
            explanation: [
              "\"Why did revenue drop 8% last week?\" is one of the most common analyst questions. A structured approach answers it faster and avoids chasing the first plausible story.",
              "Step 1: is the change real? Check for data problems: missing data loads, tracking changes, definition changes or late-arriving data. Compare with an independent source if possible. Many alarming drops are data issues.",
              "Step 2: is it unusual? Compare with the same week last year and the normal week-to-week variation. Seasonality, holidays and calendar effects such as a month with fewer weekends explain many changes.",
              "Step 3: decompose the metric. Revenue = visitors × conversion rate × average order value. Calculate how much each driver changed. If visitors fell 10% while conversion and order value held steady, the problem is traffic, not the checkout.",
              "Step 4: segment. Break the change down by channel, region, device, product and customer type. Changes are usually concentrated: a 10% traffic drop may be entirely a 60% drop in one paid channel. Then look for internal events (releases, price changes, campaigns ending) and external ones (competitor activity, weather, outages) that match the timing.",
              "Watch for mix effects. An overall average can fall even if every segment improves, when the mix shifts towards lower-value segments. This is a form of Simpson's paradox.",
            ],
            keyTerms: [
              { term: "Metric decomposition", definition: "Breaking a metric into multiplicative or additive drivers to see which changed." },
              { term: "Mix effect", definition: "A change in an overall metric caused by a shift in the share of segments rather than changes within them." },
              { term: "Simpson's paradox", definition: "A trend that appears in every group but reverses or disappears when the groups are combined." },
            ],
            steps: [
              { title: "Is it real?", body: "Rule out data loads, tracking and definition changes." },
              { title: "Is it unusual?", body: "Compare with last year and normal variation." },
              { title: "Which driver?", body: "Decompose into traffic, conversion, order value and so on." },
              { title: "Where?", body: "Segment by channel, region, device, product and customer type." },
              { title: "Why?", body: "Match timing to internal and external events, then confirm." },
            ],
            examples: [
              {
                title: "Decomposing a revenue drop",
                note: "Last week: 200,000 visitors × 2.5% conversion × £60 = £300,000. This week: 196,000 × 2.2% × £61 ≈ £263,000. Traffic fell 2% and order value rose slightly, but conversion fell 12%. Segmenting conversion by device shows the drop is only on Android, starting the day a new app version was released.",
              },
            ],
            scenario: {
              title: "Average order value fell, but nothing was wrong",
              body: "Average order value dropped 6% in a month. Every region's AOV was flat or up. The analyst finds a successful campaign brought many new customers in the lowest-AOV region, shifting the mix. The report explains the mix effect and recommends tracking AOV by segment alongside the overall figure.",
            },
            mistakes: [
              { mistake: "Jumping to a business explanation before checking the data.", fix: "Rule out data and tracking issues first." },
              { mistake: "Comparing with last week only.", fix: "Also compare with last year and typical variation." },
              { mistake: "Ignoring mix effects in averages and rates.", fix: "Check segment-level changes and segment shares separately." },
            ],
            practice: [
              {
                title: "Find the driver",
                prompt: "Sign-ups fell from 5,000 to 4,000 week over week. Landing-page visits went from 100,000 to 98,000. Which driver explains most of the drop, and what would you check next?",
                difficulty: "Medium",
                solution: "Sign-up conversion fell from 5.0% to about 4.1% while visits fell only 2%, so conversion explains most of the drop. Next: segment conversion by device, browser and channel, and check for form changes, errors or releases at the time of the drop.",
                explanation: "Decomposition isolates conversion; segmentation and event timing locate the cause.",
              },
            ],
            interview: [
              {
                q: "Daily active users dropped 15% yesterday. How do you investigate?",
                a: "First I check whether it is real: data pipeline delays, tracking changes or definition changes. Then I compare with normal variation and the same day last year. I decompose DAU into new and returning users and segment by platform, country and app version to see where the drop is concentrated, then match it to releases, outages or external events, and confirm with the relevant teams.",
              },
            ],
            summary: [
              "Check the data first, then compare with normal variation.",
              "Decompose the metric into drivers and segment the change.",
              "Look for mix effects and match timing to events.",
            ],
          },
          quiz: [
            mc(
              "Revenue = visitors × conversion × AOV. Visitors and AOV are flat but revenue fell 10%. Where should you look?",
              ["Conversion rate, segmented by device, channel and funnel step", "Visitor numbers", "Average order value", "The number of products in the catalogue"],
              "With the other drivers flat, the change must be in conversion.",
              { type: "scenario" },
            ),
            mc(
              "What should you check first when a metric drops suddenly?",
              ["Whether the drop is caused by a data or tracking issue", "Competitor pricing", "The weather", "Staff changes"],
              "Many sudden drops are data issues; rule them out before business explanations.",
            ),
            tf("An overall average can fall even when the average rises in every segment.", true, "A shift in segment mix can cause this (Simpson's paradox)."),
          ],
        },
        {
          slug: "reproducible-analysis",
          title: "Documentation and reproducible analysis",
          summary: "Make work that others can rerun, check and trust.",
          minutes: 12,
          content: {
            objectives: [
              "Explain why reproducibility matters for trust and efficiency",
              "Structure analysis files, code and documentation",
              "Use version control and peer review for analysis work",
            ],
            explanation: [
              "An analysis is reproducible if someone else, or you in six months, can rerun it and get the same result. This matters because numbers get questioned, requests repeat and analysts change roles.",
              "Keep raw data untouched and do all cleaning in code or documented steps, such as SQL scripts, Python notebooks run top to bottom, or Power Query steps. Manual edits in a spreadsheet are invisible and cannot be repeated reliably.",
              "Use a consistent structure: a README stating the question, data sources, how to run the analysis and key assumptions; folders for queries, notebooks and outputs; and clear file names with dates or versions rather than \"final_v2_really_final\".",
              "Use version control such as Git for code and queries, so you can see what changed and why. Ask a colleague to review important analyses: a second pair of eyes catches join errors, filter mistakes and misread definitions.",
              "Record the data snapshot date and any manual decisions, such as excluded outliers. If the data change later, you can explain why numbers differ from an earlier report.",
            ],
            keyTerms: [
              { term: "Reproducibility", definition: "The ability to rerun an analysis and get the same result from the same inputs." },
              { term: "README", definition: "A document describing a project's purpose, inputs, how to run it and its assumptions." },
              { term: "Version control", definition: "A system such as Git that records changes to files over time." },
              { term: "Peer review", definition: "A colleague checking an analysis for errors and clarity before it is shared." },
            ],
            examples: [
              {
                title: "A minimal project layout",
                code: "churn-analysis/\n  README.md          # question, sources, how to run, assumptions\n  queries/           # SQL that extracts the data\n  notebooks/         # analysis, run top to bottom\n  outputs/           # charts and tables, regenerated by the notebooks\n  data/raw/          # untouched extracts (not edited by hand)",
                language: "text",
                note: "Anyone can see where the numbers come from and rerun them.",
              },
            ],
            scenario: {
              title: "The number nobody could recreate",
              body: "Six months after a pricing study, the finance director asks why its revenue estimate differs from a new one. The original analyst had left, and the workbook contained manual edits with no notes. The team rebuilds the analysis in two weeks. Afterwards, the team adopts a simple rule: every shared analysis has a README, code in Git and a reviewer.",
            },
            mistakes: [
              { mistake: "Editing raw data by hand.", fix: "Keep raw data unchanged and clean it with documented, repeatable steps." },
              { mistake: "Notebooks that only work when cells are run in a particular order.", fix: "Restart and run all before sharing." },
              { mistake: "Not recording data snapshot dates.", fix: "Note when data were extracted and any exclusions applied." },
            ],
            practice: [
              {
                title: "Write a README",
                prompt: "Write the headings and one line under each for a README for an analysis of delivery delays.",
                difficulty: "Easy",
                solution: "Question: which factors are associated with late deliveries in 2025? Data: orders and shipments tables, extracted 3 March 2026. How to run: run queries/extract.sql, then notebooks/analysis.ipynb top to bottom. Assumptions: deliveries with missing scan times excluded (2.1%). Outputs: outputs/summary.pdf and charts in outputs/.",
                explanation: "The README answers what, from where, how to rerun and with which assumptions.",
              },
            ],
            interview: [
              {
                q: "How do you make sure your analysis can be trusted and reused?",
                a: "I keep raw data unchanged, do all transformations in code or documented steps, store code in version control, write a short README with sources, assumptions and how to run it, and ask a colleague to review important work before sharing.",
              },
            ],
            summary: [
              "Keep raw data unchanged and transform it in repeatable steps.",
              "Document the question, sources, assumptions and how to run the analysis.",
              "Use version control and peer review.",
            ],
          },
          quiz: [
            mc(
              "Which practice most improves reproducibility?",
              ["Doing all cleaning in code or documented steps", "Editing cells by hand in the raw data", "Saving files as final_v3", "Keeping notes in personal chat messages"],
              "Code and documented steps can be rerun exactly.",
            ),
            ms(
              "What should a good analysis README include?",
              [
                ["The question being answered", true],
                ["Data sources and snapshot date", true],
                ["How to rerun the analysis", true],
                ["Passwords for the data warehouse", false],
              ],
              "Never store credentials in documentation.",
            ),
            tf("Before sharing a notebook, restarting it and running all cells is a good check that it runs from top to bottom.", true, "It catches hidden dependencies on cells run out of order."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Conversion fell 9% overall, but rose slightly in each country. What is the likely explanation?",
          ["Traffic mix shifted towards lower-converting countries", "A tracking error must exist", "Conversion rates were calculated wrongly in each country", "Seasonality cannot affect conversion"],
          "When every segment rises but the total falls, a mix shift is the usual cause.",
          { type: "scenario" },
        ),
      ],
    },
  ],
};

/** Advanced analytics fundamentals: modelling, governance, causal thinking and ethics. */
export const analyticsAdvanced: CourseSeed = {
  slug: "analytics-advanced",
  title: "Advanced Analytics Practice",
  level: "advanced",
  summary: "Dimensional modelling, metric governance, causal inference and responsible data use.",
  description:
    "The skills that separate a senior analyst: designing analytical data models, keeping metric definitions consistent across a company, estimating the effect of changes when an experiment is not possible, and handling personal data responsibly.",
  modules: [
    {
      slug: "data-foundations",
      title: "Data foundations",
      summary: "Models and definitions that make analytics consistent.",
      lessons: [
        {
          slug: "dimensional-modelling",
          title: "Dimensional modelling for analysts",
          summary: "Design fact and dimension tables at the right grain.",
          minutes: 16,
          content: {
            objectives: [
              "Explain facts, dimensions and the star schema",
              "Declare the grain of a fact table",
              "Choose how to handle changing dimension attributes",
            ],
            explanation: [
              "Dimensional modelling, associated with Ralph Kimball, organises analytical data into fact tables and dimension tables. Facts record measurable events, such as order lines or website sessions, with numeric measures. Dimensions describe the context: customer, product, date, store. A fact table linked to its dimensions forms a star schema.",
              "The most important design decision is the grain: what exactly one row of the fact table represents, such as \"one row per order line\". Declare it first and keep every measure consistent with it. Mixing grains, for example storing an order-level shipping fee on every order line, leads to double counting.",
              "Facts can be additive (sales amount, can be summed across all dimensions), semi-additive (account balance, can be summed across accounts but not across time) or non-additive (ratios, which must be recomputed from their components).",
              "Dimension attributes change: a customer moves region, a product changes category. A Type 1 approach overwrites the old value, so history is reported under the new value. A Type 2 approach adds a new row with valid-from and valid-to dates, preserving history so last year's sales stay under last year's region. Choose per attribute based on how the business wants history reported.",
              "A shared date dimension, with fiscal periods, holidays and week definitions, prevents each analyst inventing their own calendar logic.",
            ],
            keyTerms: [
              { term: "Fact table", definition: "A table of measurable events at a declared grain, with foreign keys to dimensions." },
              { term: "Dimension table", definition: "A table of descriptive attributes used to filter and group facts." },
              { term: "Grain", definition: "The exact meaning of one row in a fact table." },
              { term: "Slowly changing dimension (Type 2)", definition: "A dimension design that keeps history by adding a new row with validity dates when an attribute changes." },
            ],
            examples: [
              {
                title: "A retail star schema",
                note: "fact_sales (grain: one row per order line) with date_key, product_key, customer_key, store_key, quantity, net_amount, cost. Dimensions: dim_date, dim_product, dim_customer (Type 2 on region), dim_store. Shipping fees are stored in a separate fact_order table at order grain.",
              },
            ],
            scenario: {
              title: "Restated regional history",
              body: "After a territory reorganisation, the sales director's report shows last year's North sales falling by 30%. The customer dimension overwrote regions (Type 1), so customers who moved to the new Central region took their history with them. The data team switches region to Type 2, and the report can now show either the historical or the current territory view.",
            },
            mistakes: [
              { mistake: "Storing measures at different grains in one fact table.", fix: "Declare one grain per fact table and create another fact table for other grains." },
              { mistake: "Summing semi-additive balances over time.", fix: "Use the closing or average balance across time periods." },
              { mistake: "Overwriting attributes when history matters.", fix: "Use a Type 2 dimension for attributes whose history must be preserved." },
            ],
            practice: [
              {
                title: "Declare the grain",
                prompt: "A subscription business wants to analyse monthly recurring revenue by plan, customer and month, and also individual payment transactions. Propose fact tables and their grains.",
                difficulty: "Medium",
                solution: "fact_subscription_month: one row per customer subscription per month, with MRR and plan key. fact_payment: one row per payment transaction, with amount, status and payment date. Both share dim_customer, dim_plan and dim_date.",
                explanation: "Two different events need two fact tables at their own grains, linked by shared dimensions.",
              },
            ],
            interview: [
              {
                q: "What is the grain of a fact table and why does it matter?",
                a: "The grain is what one row represents, such as one row per order line. Declaring it first keeps measures consistent and prevents double counting when joining or aggregating. If a measure belongs to a different grain, like an order-level fee, it belongs in a different fact table.",
              },
            ],
            summary: [
              "Facts record events at a declared grain; dimensions describe context.",
              "Know whether measures are additive, semi-additive or non-additive.",
              "Use Type 2 dimensions when history must be preserved.",
            ],
          },
          quiz: [
            mc(
              "An account balance is stored daily. Which aggregation is appropriate for a monthly view?",
              ["The month-end (closing) or average balance", "The sum of daily balances", "The count of days", "The maximum transaction"],
              "Balances are semi-additive: they cannot be summed over time.",
            ),
            mc(
              "A customer moves from North to South. You need last year's sales to stay under North. Which approach?",
              ["Type 2 slowly changing dimension", "Type 1 overwrite", "Delete the old customer row", "Store region in the fact table as text only"],
              "Type 2 preserves history with a new row and validity dates.",
              { type: "scenario" },
            ),
            tf("Storing an order-level shipping fee on every order line and summing it will overstate shipping revenue.", true, "The fee is repeated on each line; it belongs at order grain."),
          ],
        },
        {
          slug: "metric-governance",
          title: "Metric definitions and governance",
          summary: "Keep \"one version of the truth\" for the metrics that matter.",
          minutes: 13,
          content: {
            objectives: [
              "Explain why inconsistent metric definitions damage trust",
              "Create a metric catalogue with owners and definitions",
              "Describe how a semantic layer or certified data sources enforce consistency",
            ],
            explanation: [
              "When two teams report different numbers for the same metric, meetings stall and trust in data falls. Usually both are \"right\" under different definitions. Governance makes definitions explicit and shared.",
              "A metric catalogue lists each key metric with its business definition, calculation logic, filters and exclusions, grain, source tables, owner, and refresh schedule. The owner, usually a business leader with an analyst partner, approves changes.",
              "Define metrics once in code and reuse them. Options include a semantic layer or metrics layer in the data platform, certified data sources in Tableau, and shared semantic models in Power BI. Reports then reference the same definition instead of each rebuilding it.",
              "Change metrics carefully. Announce changes, version the definition, and where possible show old and new values side by side for a period, so trend breaks are understood.",
              "Data quality checks belong to governance too: freshness checks, row-count checks, and tests for uniqueness and valid values, with alerts when they fail.",
            ],
            keyTerms: [
              { term: "Metric catalogue", definition: "A documented list of metrics with definitions, logic, owners and sources." },
              { term: "Semantic layer", definition: "A shared layer that defines business metrics and dimensions once for use across tools." },
              { term: "Data owner", definition: "The person accountable for a dataset's or metric's definition and quality." },
            ],
            examples: [
              {
                title: "A catalogue entry",
                note: "Metric: Net revenue. Definition: gross sales minus returns, discounts and VAT, recognised at dispatch date. Excludes: internal test orders and staff purchases. Grain: order line. Source: fact_sales. Owner: Head of Finance. Refresh: daily at 06:00. Changes: v2 from April 2026 excludes marketplace fees.",
              },
            ],
            scenario: {
              title: "Three answers to one question",
              body: "Asked for last quarter's active customers, marketing reports 412,000, product 286,000 and finance 198,000. The analytics lead runs a workshop: the company agrees on \"customers with a paid order in the last 90 days\" as Active Customers, renames the other measures, and publishes all three in the catalogue with owners. The board pack now uses one number.",
            },
            mistakes: [
              { mistake: "Letting each report define key metrics independently.", fix: "Define them once in a shared layer and reference that definition." },
              { mistake: "Changing a definition silently.", fix: "Version and announce changes, and show old and new values during a transition." },
              { mistake: "Having metrics without owners.", fix: "Assign a business owner who approves definition changes." },
            ],
            practice: [
              {
                title: "Resolve a conflict",
                prompt: "Sales says \"conversion rate\" is orders / sessions; product says it is purchasing users / visiting users. Propose a resolution.",
                difficulty: "Medium",
                solution: "Keep both, with distinct names: \"session conversion rate\" (orders / sessions) and \"user conversion rate\" (purchasing users / visiting users). Document both in the catalogue with owners, and agree which one is the headline KPI for each audience.",
                explanation: "Both are valid; the problem is using one name for two definitions.",
              },
            ],
            interview: [
              {
                q: "Two dashboards show different revenue. How do you resolve it?",
                a: "I trace both calculations to their sources and compare definitions: filters, time basis, returns, taxes and currency. Once I find the differences, I work with the metric owner to agree a single definition, document it in the catalogue, implement it in a shared model and rename any other version so it is not confused with the official metric.",
              },
            ],
            summary: [
              "Inconsistent definitions destroy trust.",
              "Keep a metric catalogue with owners and logic.",
              "Define metrics once in a shared layer; version and announce changes.",
            ],
          },
          quiz: [
            mc(
              "Why do two teams often report different values for the same metric name?",
              ["They use different definitions, filters or sources", "One team always makes arithmetic errors", "Databases return random results", "Dashboards round differently by design"],
              "Hidden definition differences are the usual cause.",
            ),
            ms(
              "What belongs in a metric catalogue entry?",
              [
                ["Business definition and calculation logic", true],
                ["Owner", true],
                ["Source tables and refresh schedule", true],
                ["The name of whoever last viewed the dashboard", false],
              ],
              "The catalogue documents meaning, logic, ownership and sources.",
            ),
            tf("A semantic layer helps by defining metrics once so every report uses the same logic.", true, "Reports reference the shared definition instead of rebuilding it."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Order-level discounts are stored on every order line and summed in reports. What is the best fix?",
          ["Model discounts in a fact table at order grain, or allocate them to lines with a documented rule", "Divide the total by the number of lines in each report", "Hide the discount column", "Use averages instead of sums"],
          "Measures must match the fact table's grain.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "causality-and-responsibility",
      title: "Causality and responsibility",
      summary: "Estimate effects without experiments and use data responsibly.",
      lessons: [
        {
          slug: "causal-inference-basics",
          title: "Causal inference without an experiment",
          summary: "Before-after, difference-in-differences and their assumptions.",
          minutes: 16,
          content: {
            objectives: [
              "Explain why simple before-after comparisons can mislead",
              "Calculate a difference-in-differences estimate",
              "State the assumptions behind quasi-experimental methods",
            ],
            explanation: [
              "Randomised experiments are the most reliable way to measure the effect of a change, but they are not always possible: a new store layout rolled out to one region, a price change applied everywhere, a new law. Analysts still need to estimate the effect.",
              "A before-after comparison attributes all change to the intervention, including seasonality, trends and other events. If sales rose 10% after a store refit in November, most of that may be the run-up to Christmas.",
              "Difference-in-differences (DiD) compares the change in a treated group with the change in a similar untreated group over the same period: (treated after − treated before) − (control after − control before). The control group's change estimates what would have happened anyway.",
              "DiD relies on the parallel trends assumption: without the intervention, both groups would have moved in parallel. Check it by plotting both groups over several periods before the change. If their trends already diverged, the estimate is unreliable.",
              "Other approaches include interrupted time series (modelling the trend before and after a change), regression discontinuity (comparing cases just above and below a threshold, such as a credit score cut-off), and synthetic control (building a weighted combination of untreated units that matches the treated one). Each has assumptions you must state when presenting results.",
            ],
            keyTerms: [
              { term: "Counterfactual", definition: "What would have happened without the intervention." },
              { term: "Difference-in-differences", definition: "An estimate of effect based on the change in a treated group minus the change in a control group." },
              { term: "Parallel trends", definition: "The assumption that treated and control groups would have followed the same trend without the intervention." },
              { term: "Confounder", definition: "A factor that affects both the intervention and the outcome, distorting a naive comparison." },
            ],
            examples: [
              {
                title: "A store refit",
                note: "Refitted stores: weekly sales £100k before, £118k after. Similar stores without a refit: £90k before, £99k after. Before-after says +£18k. DiD: (118 − 100) − (99 − 90) = 18 − 9 = +£9k per store per week. Half of the raw increase was the seasonal rise that every store saw.",
              },
            ],
            scenario: {
              title: "Did free delivery work?",
              body: "Free delivery launched in Scotland in March. Orders there rose 15%. The analyst compares with Northern England, whose order trend matched Scotland's closely over the previous 18 months. Orders there rose 6% in the same period. The DiD estimate of about 9 points is presented with the parallel-trends chart and a note on other differences between the regions.",
            },
            mistakes: [
              { mistake: "Attributing all before-after change to the intervention.", fix: "Use a comparison group or model the pre-existing trend." },
              { mistake: "Choosing a control group that was already trending differently.", fix: "Plot pre-period trends and choose a group with parallel trends." },
              { mistake: "Presenting quasi-experimental results as if they were experimental.", fix: "State the method and its assumptions clearly." },
            ],
            practice: [
              {
                title: "Calculate DiD",
                prompt: "A loyalty scheme launched in city A. Monthly repeat-purchase rate: A before 22%, after 27%; comparable city B before 21%, after 23%. Estimate the effect and state the key assumption.",
                difficulty: "Medium",
                solution: "(27 − 22) − (23 − 21) = 5 − 2 = 3 percentage points. Assumption: without the scheme, A's repeat rate would have changed in parallel with B's.",
                explanation: "B's 2-point rise estimates the change that would have happened in A anyway.",
              },
            ],
            interview: [
              {
                q: "A feature launched to all users at once. How would you estimate its impact?",
                a: "Without a randomised control, I would look for a comparison: users or markets not yet exposed, or a regression discontinuity if eligibility had a threshold. Otherwise I would model the pre-launch trend and seasonality and compare actuals with the forecast (interrupted time series). I would state the assumptions and present a range, and recommend a holdout group for future launches.",
              },
            ],
            summary: [
              "Before-after comparisons include everything else that changed.",
              "DiD subtracts the control group's change; it relies on parallel trends.",
              "State the method and assumptions whenever you estimate effects without an experiment.",
            ],
          },
          quiz: [
            mc(
              "Treated stores: before 100, after 118. Control stores: before 90, after 99. What is the difference-in-differences estimate?",
              ["9", "18", "28", "−9"],
              "(118 − 100) − (99 − 90) = 18 − 9 = 9.",
              { type: "output_prediction" },
            ),
            mc(
              "Which assumption is central to difference-in-differences?",
              ["Parallel trends between treated and control groups without the intervention", "Both groups have equal sizes", "The outcome is normally distributed", "The intervention was randomised"],
              "DiD uses the control group's change as the counterfactual, which requires parallel trends.",
            ),
            tf("A before-after comparison automatically removes the effect of seasonality.", false, "Seasonal changes are included in the difference unless you control for them."),
          ],
        },
        {
          slug: "data-ethics-and-privacy",
          title: "Data ethics and privacy for analysts",
          summary: "Handle personal data lawfully and fairly, and avoid harmful analysis.",
          minutes: 14,
          content: {
            objectives: [
              "Apply data minimisation and purpose limitation in everyday work",
              "Distinguish anonymised, pseudonymised and personal data",
              "Recognise bias and fairness risks in analysis and models",
            ],
            explanation: [
              "Analysts handle personal data daily: names, emails, purchase histories, locations. Laws such as the EU and UK GDPR set principles for processing it, including lawfulness, purpose limitation (use data only for the purposes it was collected for, or compatible ones), data minimisation (use only what you need), accuracy, storage limitation and security. Your organisation's privacy team interprets these for your context; involve them when in doubt.",
              "In practice: query only the columns you need, avoid exporting personal data to personal devices or unapproved tools, aggregate before sharing, and delete extracts when the work is done.",
              "Pseudonymised data replaces identifiers with codes but can still be linked back to a person with additional information, so it is still personal data under GDPR. Anonymised data cannot reasonably be linked back to an individual. True anonymisation is harder than it looks: combinations of postcode, birth date and gender can identify many people. Suppress or group small counts in published tables.",
              "Bias enters through data and design. Historical data reflects past decisions: a model trained on past hiring or lending decisions can repeat their unfairness. Proxy variables such as postcode can stand in for protected characteristics. Check outcomes across groups, question whether a variable should be used at all, and document limitations.",
              "Ask the \"newspaper test\": would customers be comfortable if this analysis or its use were reported publicly? If not, raise it before going further.",
            ],
            keyTerms: [
              { term: "Personal data", definition: "Information relating to an identified or identifiable person." },
              { term: "Data minimisation", definition: "Using only the personal data that is necessary for the purpose." },
              { term: "Pseudonymisation", definition: "Replacing identifiers with codes; the data can still be re-identified with additional information." },
              { term: "Proxy variable", definition: "A variable that indirectly represents another, such as postcode reflecting ethnicity or income." },
            ],
            examples: [
              {
                title: "Small cell suppression",
                note: "A published table of complaints by store and age band shows one complaint from a customer aged 90+ at a small store. That single cell may identify the person. Group age bands (for example 75+) or suppress counts below an agreed threshold before publishing.",
              },
            ],
            scenario: {
              title: "A churn model with a postcode feature",
              body: "A churn model uses postcode as a strong predictor, and retention offers go only to high-risk customers. A review finds that some lower-income areas receive far fewer offers because their customers were historically less profitable. The team removes postcode, tests outcomes across regions and documents the decision and its trade-off in accuracy.",
            },
            mistakes: [
              { mistake: "Selecting all columns, including personal data, for convenience.", fix: "Select only the fields the analysis needs." },
              { mistake: "Treating pseudonymised data as anonymous.", fix: "Handle pseudonymised data as personal data, with the same controls." },
              { mistake: "Assuming a model is fair because it does not use protected attributes directly.", fix: "Check for proxies and compare outcomes across groups." },
            ],
            practice: [
              {
                title: "Minimise the extract",
                prompt: "You need to analyse average basket value by age band and region. The customer table has name, email, phone, full address, date of birth, region and customer ID. Which fields do you extract?",
                difficulty: "Easy",
                solution: "Customer ID (or a pseudonymous key) to join to orders, an age band derived from date of birth in the query, and region. Not name, email, phone or full address.",
                explanation: "Deriving the age band in the query avoids extracting exact birth dates.",
              },
            ],
            interview: [
              {
                q: "How do you handle personal data in your analysis?",
                a: "I use only the fields I need, derive bands or aggregates in the query where possible, keep data in approved systems, aggregate and suppress small counts before sharing, and delete extracts afterwards. For models, I check for proxies of protected characteristics and compare outcomes across groups. I involve the privacy team when a new use of data is proposed.",
              },
            ],
            summary: [
              "Use only the personal data you need, for the agreed purpose.",
              "Pseudonymised data is still personal data; anonymisation is harder than it looks.",
              "Check for bias and proxies, and document limitations.",
            ],
          },
          quiz: [
            mc(
              "Customer names are replaced with random IDs, but a lookup table linking IDs to names still exists. How should the data be treated?",
              ["As personal data (pseudonymised)", "As anonymous data", "As public data", "As aggregated data"],
              "It can be re-identified with additional information, so it remains personal data.",
              { type: "scenario" },
            ),
            mc(
              "Which practice best follows data minimisation?",
              ["Extracting only the fields required and deriving age bands in the query", "Selecting all columns in case they are useful later", "Copying the customer table to a laptop", "Sharing raw extracts by email"],
              "Minimisation limits personal data to what the purpose needs.",
            ),
            tf("A model can be unfair even if it does not use protected attributes, because other variables may act as proxies.", true, "Postcode, for example, can correlate with protected characteristics."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Leadership wants to know whether a price rise in one region reduced demand. No experiment was run. What is a sound approach?",
          ["Difference-in-differences with a comparable region, after checking parallel pre-trends", "Compare the region's sales before and after only", "Ask customers if they noticed the price", "Assume no effect"],
          "A comparison group with parallel trends estimates the counterfactual.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
