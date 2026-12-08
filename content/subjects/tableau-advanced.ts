import { mc, ms, tf, type CourseSeed, type ModuleSeed } from "../seed-types";

/** Extra module for the existing intermediate course "tableau-intermediate". */
export const tableauIntermediateModules: ModuleSeed[] = [
  {
    slug: "interactivity",
    title: "Interactivity",
    summary: "Parameters and dashboard actions that let users explore.",
    lessons: [
      {
        slug: "parameters",
        title: "Parameters and dynamic views",
        summary: "Let users switch measures, set thresholds and run what-if scenarios.",
        minutes: 13,
        content: {
          objectives: [
            "Explain what a parameter is and why it does nothing until referenced",
            "Build a measure selector with a parameter and a calculated field",
            "Use a parameter for a what-if threshold or a Top N control",
          ],
          explanation: [
            "A parameter is a workbook-wide value the user can change through a parameter control, such as a dropdown, slider or type-in box. It has a data type, a current value and allowable values: all values, a list or a range.",
            "A parameter on its own changes nothing. It only has an effect when something references it: a calculated field, a filter (such as Top N by a parameter), a reference line or a bin size. This is the most common reason a new parameter \"doesn't work\".",
            "A classic use is a measure selector. Create a string parameter with the values Sales, Profit and Quantity, then a calculated field that returns the chosen measure with CASE. Put that field on the view, and the user can switch the chart between measures with one control.",
            "Parameters also support what-if analysis: a \"discount %\" parameter used in a calculation of projected revenue, or a \"target margin\" parameter used to colour products above or below target. Since Tableau 2020.1, list and range parameters can refresh their values from a field when the workbook opens, so a list of regions stays up to date.",
            "Parameter actions (Tableau 2019.2 and later) let users set a parameter by clicking a mark, which turns any chart into a control.",
          ],
          syntax: '// Parameter: [Choose Measure] (string list: "Sales", "Profit", "Quantity")\n// Calculated field: [Selected Measure]\nCASE [Choose Measure]\n  WHEN "Sales" THEN SUM([Sales])\n  WHEN "Profit" THEN SUM([Profit])\n  WHEN "Quantity" THEN SUM([Quantity])\nEND',
          syntaxLanguage: "text",
          keyTerms: [
            { term: "Parameter", definition: "A user-controlled, workbook-wide value that can be referenced in calculations, filters and reference lines." },
            { term: "Parameter control", definition: "The on-screen input (dropdown, slider, type-in) used to change a parameter's value." },
            { term: "Parameter action", definition: "A dashboard action that sets a parameter's value when the user interacts with a mark." },
          ],
          examples: [
            {
              title: "A Top N control",
              note: "Create an integer parameter [Top N] with a range of 5 to 50. On the Product filter, choose Top → By field → [Top N] by SUM(Sales). Show the parameter control so users can choose how many products to see.",
            },
          ],
          scenario: {
            title: "One chart instead of six",
            body: "A category manager's workbook has six nearly identical sheets, one per measure. The analyst replaces them with one sheet driven by a measure selector parameter and a dynamic title that includes the chosen measure. Maintenance drops to one sheet and the dashboard has room for a breakdown chart.",
          },
          mistakes: [
            { mistake: "Creating a parameter and expecting the view to change.", fix: "Reference it in a calculated field, filter or reference line." },
            { mistake: "Forgetting to show the parameter control.", fix: "Right-click the parameter and choose Show Parameter, or add it to the dashboard." },
            { mistake: "A static list parameter that goes out of date.", fix: "Use a list populated from a field and set it to refresh when the workbook opens." },
          ],
          practice: [
            {
              title: "What-if price change",
              prompt: "Create the logic for a parameter [Price Change %] (range −20 to 20) and a calculated field that shows projected revenue if prices change by that percentage, assuming volume stays the same.",
              difficulty: "Medium",
              solution: "SUM([Sales]) * (1 + [Price Change %] / 100)",
              explanation: "The parameter feeds the calculation; the stated assumption (volume unchanged) should appear in a caption because real demand usually responds to price.",
            },
          ],
          interview: [
            {
              q: "How would you let users switch a chart between Sales and Profit in Tableau?",
              a: "Create a string parameter listing the measures, a calculated field using CASE on the parameter to return SUM([Sales]) or SUM([Profit]), put that field on the view and show the parameter control. I would also make the title dynamic so it names the selected measure.",
            },
          ],
          summary: [
            "Parameters are user-controlled values that act only when referenced.",
            "Use them for measure selectors, Top N controls and what-if scenarios.",
            "Dynamic parameters and parameter actions keep them current and interactive.",
          ],
        },
        quiz: [
          mc(
            "You create a parameter and show its control, but the view does not change when you use it. What is the most likely reason?",
            ["Nothing in the view references the parameter", "Parameters only work in extracts", "The parameter must be a dimension", "Tableau needs restarting"],
            "Parameters take effect only through calculations, filters or reference lines that use them.",
            { type: "scenario" },
          ),
          mc(
            "Which calculated field correctly returns the measure chosen in a [Choose Measure] parameter?",
            ['CASE [Choose Measure] WHEN "Sales" THEN SUM([Sales]) WHEN "Profit" THEN SUM([Profit]) END', "SUM([Choose Measure])", "[Choose Measure] + [Sales]", "{FIXED [Choose Measure] : SUM([Sales])}"],
            "CASE maps each parameter value to the matching aggregate.",
            { type: "code_interpretation" },
          ),
          tf("A parameter is global to the workbook and can be used by several sheets.", true, "Parameters are workbook-level objects."),
        ],
      },
      {
        slug: "dashboard-actions",
        title: "Dashboard actions",
        summary: "Connect sheets with filter, highlight, URL, sheet, parameter and set actions.",
        minutes: 13,
        content: {
          objectives: [
            "Choose the right dashboard action type for an interaction",
            "Configure how an action is triggered and what happens when the selection is cleared",
            "Design actions users can discover and understand",
          ],
          explanation: [
            "Dashboard actions make sheets respond to each other. The types are: Filter (selecting marks filters target sheets), Highlight (matching marks are emphasised, others dimmed), Go to URL (opens a web page, which can include field values), Go to Sheet (navigates to another sheet or dashboard), Change Parameter (sets a parameter) and Change Set Values (adds the selected marks to a set).",
            "Each action runs on Hover, Select or Menu. Select is the most predictable. Hover is good for highlights but can feel jumpy for filters. Menu adds a link to the tooltip, which suits navigation.",
            "For filter actions, decide what happens when the selection is cleared: show all values, keep the filtered values or exclude all values. \"Exclude all values\" is useful for a detail table that should stay empty until the user picks something, together with a note such as \"Select a region to see stores\".",
            "Use \"Use as Filter\" on a sheet for a quick filter action, then refine it in Dashboard → Actions. Name actions clearly; they are listed in the workbook and are easier to maintain with descriptive names.",
            "Users cannot use interactions they do not know exist. Add a short instruction near the chart, such as \"Click a region to filter the dashboard\", and show the current selection in titles.",
          ],
          keyTerms: [
            { term: "Filter action", definition: "Selecting marks in a source sheet filters one or more target sheets." },
            { term: "Highlight action", definition: "Selecting marks emphasises related marks in other sheets without removing data." },
            { term: "Set action", definition: "Selecting marks changes the members of a set, which calculations and colours can respond to." },
          ],
          examples: [
            {
              title: "Map to store table",
              note: "A dashboard has a regional map and a store table. A filter action on Select from the map to the table, with \"Exclude all values\" when cleared, keeps the table empty until a region is clicked. The table title reads \"Stores in <Region>\".",
            },
          ],
          scenario: {
            title: "From summary to order detail",
            body: "A finance dashboard shows overdue invoices by customer. The analyst adds a filter action to an invoice table, a Menu action linking each invoice to the billing system with the invoice number in the URL, and a Go to Sheet action to a customer history page. Collectors move from the summary to the invoice they need in two clicks.",
          },
          mistakes: [
            { mistake: "Using hover filter actions that change the dashboard as the mouse moves.", fix: "Use Select for filters; reserve Hover for highlights or tooltips." },
            { mistake: "Leaving users unaware that charts are clickable.", fix: "Add a short instruction and reflect the selection in titles." },
            { mistake: "A detail table showing all rows by default, overwhelming users.", fix: "Use \"Exclude all values\" when the selection is cleared, with a prompt to select." },
          ],
          practice: [
            {
              title: "Pick the action",
              prompt: "Choose an action type for each: (a) clicking a product opens its page on the company website; (b) clicking a month highlights the same month in three other charts; (c) clicking a category limits a detail table to that category.",
              difficulty: "Easy",
              solution: "(a) Go to URL with the product ID in the URL. (b) Highlight action. (c) Filter action on Select.",
              explanation: "Each interaction maps to the action type designed for it.",
            },
          ],
          interview: [
            {
              q: "What is the difference between a filter action and a highlight action?",
              a: "A filter action removes non-matching data from the target sheets, so totals and axes change. A highlight action keeps all data and only emphasises matching marks, which preserves context. I use highlight for comparison and filter when users need to focus on a subset.",
            },
          ],
          summary: [
            "Action types: Filter, Highlight, URL, Go to Sheet, Change Parameter and Change Set Values.",
            "Choose the trigger and the clear-selection behaviour deliberately.",
            "Tell users how to interact and reflect selections in titles.",
          ],
        },
        quiz: [
          mc(
            "You want a detail table to stay empty until the user clicks a region. Which setting do you choose for the filter action when the selection is cleared?",
            ["Exclude all values", "Show all values", "Keep filtered values", "Highlight all values"],
            "Exclude all values shows nothing until a selection is made.",
          ),
          mc(
            "Which action type should open a customer's record in a CRM using the customer ID?",
            ["Go to URL", "Highlight", "Change Set Values", "Filter"],
            "A URL action can include field values in the link.",
          ),
          tf("A highlight action removes non-matching marks from the target sheets.", false, "Highlight keeps all marks and dims the non-matching ones; filter removes them."),
        ],
      },
    ],
    chapterQuestions: [
      mc(
        "Users should pick a measure from a dropdown and then click a region to see its stores. Which combination fits?",
        ["A parameter with a calculated field, plus a filter action from the region chart", "Two LOD expressions", "A data source filter", "A highlight action only"],
        "The parameter drives the measure; the filter action drives the drill to stores.",
        { type: "business_case" },
      ),
    ],
  },
];

/** Advanced Tableau: order of operations, table calculations, data modelling and performance. */
export const tableauAdvanced: CourseSeed = {
  slug: "tableau-advanced",
  title: "Advanced Tableau",
  level: "advanced",
  summary: "Order of operations, advanced table calculations, relationships and performance.",
  description:
    "Understand exactly when Tableau applies each filter and calculation, write table calculations that compute along the right direction, model multi-table data with relationships, and build workbooks that stay fast. These are concept lessons with worked examples; they do not run Tableau.",
  modules: [
    {
      slug: "calculation-mastery",
      title: "Calculation mastery",
      summary: "Order of operations and advanced table calculations.",
      lessons: [
        {
          slug: "order-of-operations",
          title: "Tableau's order of operations",
          summary: "Know when each filter and calculation runs, and use it on purpose.",
          minutes: 16,
          content: {
            objectives: [
              "List the main stages of Tableau's order of operations",
              "Fix a Top N filter that ignores another filter by using context",
              "Hide rows without changing a table calculation",
            ],
            explanation: [
              "Tableau processes a view in a fixed sequence, often called the order of operations. The main stages are: extract filters, data source filters, context filters, then sets, conditional filters, Top N filters and FIXED LOD expressions, then dimension filters, then INCLUDE and EXCLUDE LOD expressions, then measure filters, then table calculations (along with forecasts, totals and reference lines), then table calculation filters, and finally trend lines.",
              "This explains many \"wrong\" results. A Top N filter is evaluated before regular dimension filters. If you filter to the West region and show the Top 10 products, Tableau first finds the Top 10 products overall, then keeps those that are in the West, so you might see only 4. Adding the Region filter to context makes it run first, and Top 10 is then calculated within the West.",
              "FIXED LOD expressions are also computed before dimension filters, which is useful for stable values such as a customer's first order date, but surprising if you expected a filter to change them. Context filters apply before FIXED.",
              "Table calculations run after almost everything else. A percent-of-total calculation changes when you filter out categories, because the filtered rows are no longer in the view. To hide rows but keep them in the calculation, use a table calculation as the filter, for example a calculated field LOOKUP(ATTR([Category]), 0) placed on Filters. Because it is a table calculation, it is applied after the percent of total has been computed.",
              "Use context filters deliberately. They change results and, on large data sources, they create a temporary result that other filters query. Context filters that cut the data substantially can help performance; many context filters that change often can hurt it.",
            ],
            keyTerms: [
              { term: "Order of operations", definition: "The fixed sequence in which Tableau applies filters and calculations." },
              { term: "Context filter", definition: "A filter applied before Top N, sets, conditional filters and FIXED LOD expressions." },
              { term: "Table calculation filter", definition: "A filter based on a table calculation, applied after table calculations are computed." },
            ],
            steps: [
              { title: "Extract and data source filters", body: "Limit the data available to the workbook." },
              { title: "Context filters", body: "Define the subset that later steps work on." },
              { title: "Sets, conditional, Top N and FIXED", body: "Computed on the context." },
              { title: "Dimension filters", body: "Regular filters on dimensions." },
              { title: "INCLUDE / EXCLUDE and measure filters", body: "Then filters on aggregated measures." },
              { title: "Table calculations, then table calculation filters", body: "Computed on what is left in the view." },
            ],
            examples: [
              {
                title: "Top 10 within a region",
                note: "Problem: Region = West and Top 10 products by sales shows only 6 products. Fix: right-click the Region filter → Add to Context. The Top 10 is now computed after the region filter, showing 10 West products.",
              },
            ],
            scenario: {
              title: "Percent of total that keeps changing",
              body: "A category share chart shows each category's percent of total sales. When a manager filters out two small categories, the remaining shares jump to add up to 100%. The analyst replaces the category filter with a LOOKUP-based table calculation filter, so the hidden categories still count in the total and the shares stay correct.",
            },
            mistakes: [
              { mistake: "Combining a Top N filter with a dimension filter and expecting Top N within the filtered data.", fix: "Add the dimension filter to context." },
              { mistake: "Filtering out rows and expecting percent-of-total to keep the original total.", fix: "Use a table calculation filter, or compute the total with an LOD expression." },
              { mistake: "Adding every filter to context.", fix: "Use context only where the order matters or it significantly reduces data." },
            ],
            practice: [
              {
                title: "Explain the result",
                prompt: "A view filters Customer Segment = Corporate (regular filter) and uses {FIXED [Customer ID] : SUM([Sales])} to band customers by lifetime sales. A manager says the bands include sales from other segments. Explain why and how to fix it.",
                difficulty: "Hard",
                solution: "FIXED LOD expressions are computed before dimension filters, so the customer's total includes all segments. If customers can appear in more than one segment, add the Segment filter to context so it is applied before the FIXED calculation, or include Segment in the FIXED dimensions.",
                explanation: "Context filters run before FIXED; regular dimension filters run after.",
              },
            ],
            interview: [
              {
                q: "Why might a Top 10 filter show fewer than 10 items?",
                a: "Because Top N is evaluated before regular dimension filters. Tableau finds the Top 10 across all data, then the dimension filter removes some of them. Making the other filter a context filter applies it first, so the Top 10 is calculated within the filtered data.",
              },
            ],
            summary: [
              "Context filters run before Top N, sets and FIXED; dimension filters run after.",
              "Table calculations run late; table calculation filters run after them.",
              "Use the order deliberately to fix Top N and percent-of-total problems.",
            ],
          },
          quiz: [
            mc(
              "A view filters Region = West and shows the Top 10 products, but only 6 products appear. What is the standard fix?",
              ["Add the Region filter to context", "Convert Region to a measure", "Use a highlight action", "Create an extract"],
              "Context filters are applied before Top N filters.",
              { type: "scenario" },
            ),
            mc(
              "Which is evaluated first?",
              ["Context filters", "Dimension filters", "Measure filters", "Table calculation filters"],
              "Context filters come before FIXED, Top N, dimension, measure and table calculation filters.",
            ),
            mc(
              "You want to hide some categories from a percent-of-total chart without changing the total. What works?",
              ["A filter on a table calculation such as LOOKUP(ATTR([Category]), 0)", "A regular dimension filter on Category", "A data source filter", "An extract filter"],
              "Table calculation filters are applied after table calculations, so the total is unchanged.",
            ),
            tf("A regular dimension filter changes the result of a FIXED LOD expression.", false, "FIXED is computed before dimension filters; only context, data source and extract filters affect it."),
          ],
        },
        {
          slug: "advanced-table-calculations",
          title: "Advanced table calculations",
          summary: "Control addressing and partitioning, and build moving averages and period comparisons.",
          minutes: 16,
          content: {
            objectives: [
              "Explain addressing and partitioning in table calculations",
              "Write moving averages, period-over-period change and percent of total",
              "Use RANK and INDEX for ranking and Top N within groups",
            ],
            explanation: [
              "Every table calculation has two kinds of dimensions. Addressing dimensions are the direction the calculation moves along, such as months for a running total. Partitioning dimensions define where the calculation restarts, such as each region. In the Compute Using dialog, the dimensions you tick are addressing; the rest of the view's dimensions partition.",
              "A running total by month for each region addresses Month and partitions by Region: the total restarts for each region. If you accidentally address both, it runs across regions and the results look wrong.",
              "WINDOW functions aggregate over a range of rows relative to the current one. WINDOW_AVG(SUM([Sales]), -2, 0) is a 3-period moving average: the current row and the two before it. LOOKUP(SUM([Sales]), -1) returns the previous row's value, so (SUM([Sales]) - LOOKUP(SUM([Sales]), -1)) / ABS(LOOKUP(SUM([Sales]), -1)) is period-over-period growth.",
              "TOTAL(SUM([Sales])) returns the total across the partition, so SUM([Sales]) / TOTAL(SUM([Sales])) is percent of total. RANK(SUM([Sales])) ranks within each partition, and INDEX() numbers rows, which can be used as a filter (INDEX() <= 5) for Top N within each group.",
              "Table calculations depend on the marks in the view. If a month has no data, LOOKUP(..., -1) returns the previous existing row, not the previous calendar month. Show missing values for dates, or use a data model that includes every period, when that matters.",
            ],
            syntax: '// 3-period moving average\nWINDOW_AVG(SUM([Sales]), -2, 0)\n\n// Month-over-month growth\n(SUM([Sales]) - LOOKUP(SUM([Sales]), -1)) / ABS(LOOKUP(SUM([Sales]), -1))\n\n// Percent of total\nSUM([Sales]) / TOTAL(SUM([Sales]))\n\n// Top 5 products within each category (as a filter)\nINDEX() <= 5   // sort by sales, compute using Product',
            syntaxLanguage: "text",
            keyTerms: [
              { term: "Addressing", definition: "The dimensions a table calculation moves along." },
              { term: "Partitioning", definition: "The dimensions that define groups in which a table calculation restarts." },
              { term: "WINDOW function", definition: "A table calculation that aggregates over a range of rows relative to the current row." },
              { term: "LOOKUP", definition: "Returns the value of an expression at an offset from the current row." },
            ],
            examples: [
              {
                title: "Top 3 products per region",
                note: "Put Region and Product on Rows and SUM(Sales) on Columns. Create a field Rank = RANK(SUM([Sales])) and put it on Filters with Compute Using set to Product, keeping values 1 to 3. Each region now shows its own top 3, because Region partitions the calculation.",
              },
            ],
            scenario: {
              title: "The running total that never restarted",
              body: "A dashboard shows cumulative sales by month for each sales team, but every team after the first starts from a huge number. The analyst opens Compute Using and finds it set to Table (down), which addresses both Team and Month. Changing it to compute using Month only makes Team a partition, and each team's line starts from zero.",
            },
            mistakes: [
              { mistake: "Leaving Compute Using on the default and not checking it.", fix: "Set specific dimensions so the calculation does not change when the layout changes." },
              { mistake: "Using LOOKUP for month-over-month when some months have no data.", fix: "Show missing dates or make sure every period has a row." },
              { mistake: "Using a regular filter to keep the top 5, which changes the ranking base.", fix: "Filter on the table calculation (RANK or INDEX) instead." },
            ],
            practice: [
              {
                title: "Year-over-year growth",
                prompt: "A view has Month (continuous) on Columns and SUM(Sales) on Rows across three years. Write a table calculation for year-over-year growth on monthly data.",
                difficulty: "Hard",
                hint: "Use LOOKUP with an offset of 12 when addressing along months.",
                solution: "(SUM([Sales]) - LOOKUP(SUM([Sales]), -12)) / ABS(LOOKUP(SUM([Sales]), -12))  // compute using the month field",
                explanation: "Each month is compared with the row 12 months earlier. This assumes every month has a row; missing months would shift the comparison.",
              },
            ],
            interview: [
              {
                q: "Explain addressing and partitioning in Tableau table calculations.",
                a: "Addressing fields are the direction the calculation moves along, such as months for a running total. Partitioning fields split the view into groups where the calculation restarts, such as regions. Setting Compute Using to specific dimensions makes this explicit, so the result does not change when someone rearranges the view.",
              },
            ],
            summary: [
              "Addressing is the direction; partitioning is where it restarts.",
              "WINDOW_AVG, LOOKUP, TOTAL, RANK and INDEX cover most business needs.",
              "Set Compute Using explicitly and watch for missing periods.",
            ],
          },
          quiz: [
            mc(
              "What does WINDOW_AVG(SUM([Sales]), -2, 0) compute along months?",
              ["A 3-month moving average including the current month", "A 2-month moving average", "The average of all months", "Sales two months ago"],
              "The window covers the two previous rows and the current row.",
              { type: "code_interpretation" },
            ),
            mc(
              "A running total by Month should restart for each Region. How should Compute Using be set?",
              ["Compute using Month, so Region partitions", "Compute using Region, so Month partitions", "Table (across and down)", "It cannot restart"],
              "Addressing Month and partitioning by Region restarts the total per region.",
            ),
            mc(
              "Which expression gives each mark's share of the partition total?",
              ["SUM([Sales]) / TOTAL(SUM([Sales]))", "SUM([Sales]) / SUM([Sales])", "RUNNING_SUM(SUM([Sales]))", "INDEX() / SIZE()"],
              "TOTAL returns the total across the partition.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A user filters out one product and the remaining products' percent of total changes. They want it to stay the same. What is the cleanest fix?",
          ["Use a table calculation filter instead of a regular filter", "Add the filter to context", "Convert sales to a dimension", "Use a data source filter"],
          "Table calculation filters hide marks after the percent of total is computed.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "modelling-and-performance",
      title: "Modelling and performance",
      summary: "Combine tables correctly and keep workbooks fast.",
      lessons: [
        {
          slug: "relationships-and-joins",
          title: "Relationships, joins and blending",
          summary: "Combine tables without duplicating values.",
          minutes: 15,
          content: {
            objectives: [
              "Explain the logical layer (relationships) and physical layer (joins)",
              "Choose between relationships, joins and blending",
              "Recognise and avoid duplicated measures from joins",
            ],
            explanation: [
              "Since Tableau 2020.2, data sources have two layers. The logical layer combines tables with relationships, shown as flexible lines (often called noodles). The physical layer, inside each logical table, combines tables with joins and unions.",
              "Relationships do not merge tables up front. Tableau keeps each table at its own level of detail and chooses the appropriate joins when it builds each view, based on the fields used. If a view uses only Orders, the Targets table is not queried. That avoids the classic problem of duplicated values when tables have different grains.",
              "Joins merge tables into one at the row level before analysis. If Orders (one row per order line) is joined to Targets (one row per region per month), each target is repeated on every order line, and SUM([Target]) is inflated. Joins are still useful when you need a single flat table at one grain, for example adding product attributes to order lines.",
              "Blending combines data from different data sources in a single view, aggregating the secondary source at the level of the linking fields. It behaves like a left join from the primary source at an aggregated level. Relationships have replaced most uses of blending, but it remains useful for combining published data sources you cannot edit.",
              "Relationships have performance options for cardinality and referential integrity. Leave them as defaults unless you are sure; setting them incorrectly can produce wrong results.",
            ],
            keyTerms: [
              { term: "Logical layer", definition: "The data source canvas where tables are combined with relationships and keep their own level of detail." },
              { term: "Physical layer", definition: "The layer inside a logical table where tables are combined with joins and unions." },
              { term: "Relationship", definition: "A flexible connection between tables that Tableau turns into appropriate joins for each view." },
              { term: "Data blending", definition: "Combining an aggregated secondary data source with a primary source in a single view, linked on common fields." },
            ],
            examples: [
              {
                title: "Sales versus target",
                note: "Orders has one row per order line; Targets has one row per Region and Month. Relate them on Region and Month (with a matching date field). A view of SUM(Sales) and SUM(Target) by Region and Month shows correct targets, because Tableau aggregates each table at its own grain before combining.",
              },
            ],
            scenario: {
              title: "Targets three times too high",
              body: "A sales dashboard shows targets far above what managers agreed. The analyst finds the Targets table was joined to Orders in the physical layer, repeating each monthly target on every order line. Rebuilding the data source with a relationship between Orders and Targets restores the correct totals without any LOD workarounds.",
            },
            mistakes: [
              { mistake: "Joining tables of different grain and summing the repeated values.", fix: "Use a relationship so each table keeps its own level of detail." },
              { mistake: "Using blending by default for tables in the same database.", fix: "Use relationships; reserve blending for separate data sources you cannot combine." },
              { mistake: "Changing relationship performance options without checking the data.", fix: "Only set cardinality and referential integrity when you have verified them." },
            ],
            practice: [
              {
                title: "Choose the approach",
                prompt: "You have Orders (order lines), Products (one row per product) and Monthly Budget (one row per category per month). How would you combine them?",
                difficulty: "Medium",
                solution: "Relate Orders to Products on Product ID, and relate Monthly Budget to the model on Category and month. Using relationships keeps the budget at its own grain, so SUM(Budget) is not repeated across order lines.",
                explanation: "A join from Orders to Monthly Budget would repeat budget values; relationships avoid that.",
              },
            ],
            interview: [
              {
                q: "What is the difference between a relationship and a join in Tableau?",
                a: "A join merges tables into one row-level table before analysis, which can duplicate values when tables have different grains. A relationship keeps tables separate at their own level of detail, and Tableau generates the right joins for each view based on the fields used. Relationships are the default choice for multi-table models.",
              },
            ],
            summary: [
              "Relationships (logical layer) keep each table's grain; joins (physical layer) merge rows.",
              "Joining tables of different grain inflates repeated measures.",
              "Blending links separate data sources at an aggregated level.",
            ],
          },
          quiz: [
            mc(
              "Orders (order lines) is joined to Targets (one row per region per month). SUM([Target]) looks far too high. Why?",
              ["Each target is repeated on every matching order line", "Targets are stored as strings", "The join type must be outer", "SUM does not work on targets"],
              "Joining tables of different grain duplicates the coarser table's values.",
              { type: "scenario" },
            ),
            mc(
              "Which statement about relationships is correct?",
              ["Tableau chooses joins at query time based on the fields used in the view", "They permanently merge tables into one", "They can only be used with extracts", "They always use an inner join"],
              "Relationships are flexible and resolved for each view.",
            ),
            tf("Data blending aggregates the secondary data source at the level of the linking fields.", true, "That is why blended measures from the secondary source are always aggregated."),
          ],
        },
        {
          slug: "performance-and-extracts",
          title: "Performance, extracts and governance",
          summary: "Find what makes a workbook slow and fix it.",
          minutes: 14,
          content: {
            objectives: [
              "Use the Performance Recorder to find slow steps",
              "Choose between live connections and extracts",
              "Apply design changes that make dashboards faster",
            ],
            explanation: [
              "Measure before changing anything. The Performance Recorder (Help → Settings and Performance → Start Performance Recording) records query execution, rendering and computation time for each step. Recent versions of Tableau Desktop also include a Workbook Optimizer that checks a workbook against common best practices.",
              "A live connection queries the source each time a view changes, so data is always current but speed depends on the database. An extract (.hyper file) is a snapshot optimised for Tableau's engine. Extracts are often faster, can be filtered and aggregated to reduce size, and can be refreshed on a schedule on Tableau Server or Tableau Cloud. Choose based on freshness needs and database performance.",
              "Many dashboards are slow because of design, not data. Each sheet sends its own queries, so fewer sheets help. Views with tens of thousands of marks render slowly; aggregate or summarise them. Filters set to show \"Only Relevant Values\" must query the data to update their lists; use them only where needed. Text-heavy calculations are slower than numeric or Boolean ones.",
              "Filter early. Extract filters and data source filters reduce data before any view runs. Hiding unused fields and aggregating an extract to the level the dashboard needs can shrink it dramatically.",
              "Governance supports trust as well as speed. Publish certified data sources with clear field names and descriptions, so analysts reuse the same definitions instead of rebuilding them in each workbook.",
            ],
            keyTerms: [
              { term: "Extract", definition: "A snapshot of data stored in Tableau's .hyper format, optimised for fast queries." },
              { term: "Live connection", definition: "A connection that queries the source database directly for each view." },
              { term: "Performance Recorder", definition: "A Tableau feature that records how long queries, calculations and rendering take." },
              { term: "Certified data source", definition: "A published data source marked as trusted and recommended for use." },
            ],
            examples: [
              {
                title: "A 40-second dashboard",
                note: "The recording shows most time in queries for six filters set to Only Relevant Values and a detail table with 120,000 marks. Changing four filters to All Values in Database, moving the table to a drill-through page and using an aggregated extract brings load time down to a few seconds.",
              },
            ],
            scenario: {
              title: "Fast enough for the Monday meeting",
              body: "A weekly operations dashboard on a live connection to a busy transactional database takes over a minute to load each Monday. The analyst moves it to an extract refreshed early every Monday morning, filtered to the last two years and aggregated to day and store. The dashboard now loads quickly, and the database is no longer slowed down during the meeting.",
            },
            mistakes: [
              { mistake: "Optimising by guesswork.", fix: "Record performance first and fix the slowest steps." },
              { mistake: "Putting every possible filter on the dashboard with Only Relevant Values.", fix: "Keep a few filters and use relevant values only where it helps users." },
              { mistake: "Extracting all rows and columns when the dashboard needs a summary.", fix: "Hide unused fields, filter and aggregate the extract." },
            ],
            practice: [
              {
                title: "Prioritise fixes",
                prompt: "A dashboard has 9 sheets, a scatter plot with 200,000 marks, 8 quick filters showing relevant values and a live connection to a slow database. List your first three actions.",
                difficulty: "Medium",
                solution: "1. Run the Performance Recorder to confirm where the time goes. 2. Reduce marks and sheets: aggregate the scatter plot or move it to a detail page, and remove sheets that do not answer the dashboard's core questions. 3. Use a filtered, aggregated extract refreshed on a schedule, and reduce the quick filters or switch most to All Values.",
                explanation: "Measure first, then address the largest design and data costs.",
              },
            ],
            interview: [
              {
                q: "How do you speed up a slow Tableau dashboard?",
                a: "I record performance to find whether queries, calculations or rendering are slow. Common fixes are fewer sheets and marks, fewer relevant-value filters, simpler calculations, filtering early with data source or extract filters, and an aggregated extract when the database is the bottleneck and real-time data is not required.",
              },
            ],
            summary: [
              "Measure with the Performance Recorder before optimising.",
              "Extracts trade freshness for speed; filter and aggregate them.",
              "Fewer sheets, fewer marks and simpler filters make dashboards faster.",
            ],
          },
          quiz: [
            mc(
              "What should you do first when a dashboard is slow?",
              ["Record performance to find the slowest steps", "Convert every chart to a table", "Add more context filters", "Increase the number of sheets"],
              "Measurement shows where effort will help.",
            ),
            ms(
              "Which changes usually make a Tableau dashboard faster?",
              [
                ["Reducing the number of marks in large views", true],
                ["Using a filtered, aggregated extract", true],
                ["Setting every quick filter to Only Relevant Values", false],
                ["Removing sheets that do not answer the core question", true],
              ],
              "Relevant-value filters need extra queries; the other changes reduce work.",
            ),
            tf("A live connection always shows the current data in the source, while an extract shows data as of its last refresh.", true, "That is the main trade-off between the two."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Targets are inflated after combining Orders and Targets, and the dashboard is slow on a live connection. Which plan addresses both?",
          ["Use a relationship instead of a join, then publish an aggregated extract on a refresh schedule", "Add context filters to every sheet", "Blend the tables and add more quick filters", "Switch all charts to text tables"],
          "The relationship fixes the grain problem; the extract addresses speed.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
