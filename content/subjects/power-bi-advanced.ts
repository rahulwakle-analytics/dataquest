import { mc, ms, tf, type CourseSeed, type ModuleSeed } from "../seed-types";

/** Extra Intermediate modules: modelling and Power Query, plus iterators. */
export const powerBiIntermediateModules: ModuleSeed[] = [
  {
    slug: "modelling-and-shaping",
    title: "Data modelling and shaping",
    summary: "Star schemas, relationships and the Power Query steps that feed them.",
    lessons: [
      {
        slug: "star-schema-relationships",
        title: "Star schemas and relationships",
        summary: "Design a model that filters correctly and stays fast.",
        minutes: 15,
        content: {
          objectives: [
            "Separate facts from dimensions in a star schema",
            "Explain relationship cardinality and cross-filter direction",
            "Recognise why a dedicated date table is needed",
          ],
          explanation: [
            "A star schema puts one fact table of events (sales lines, orders, website visits) in the centre, surrounded by dimension tables that describe them (Product, Customer, Store, Date). Each dimension has a unique key, and the fact table holds that key for every row.",
            "Most relationships should be one-to-many, from the dimension (one side, unique keys) to the fact (many side). Filters flow from the one side to the many side: picking a product category in a slicer filters the Sales rows for those products.",
            "Cross-filter direction is single by default, from dimension to fact. Bidirectional filtering lets the fact filter the dimension too, but it can create ambiguous paths and slow reports. Turn it on only for a specific need, such as a many-to-many bridge, and prefer measures that handle the logic instead.",
            "A date table has one row per day with no gaps, plus columns such as Year, Quarter, Month and Weekday. Mark it as a date table and relate it to every date column you analyse. Time-intelligence functions rely on it.",
          ],
          keyTerms: [
            { term: "Star schema", definition: "A model with a central fact table related to surrounding dimension tables." },
            { term: "Cardinality", definition: "How rows match across a relationship: one-to-many, one-to-one or many-to-many." },
            { term: "Cross-filter direction", definition: "Which way filters travel across a relationship: single or both." },
            { term: "Date table", definition: "A continuous calendar table marked as the model's date table." },
          ],
          examples: [
            { title: "A retail model", note: "Sales (fact: Date, ProductKey, StoreKey, CustomerKey, Quantity, Amount) related many-to-one to Date, Product, Store and Customer. A slicer on Store[Region] filters Sales through the Store relationship." },
          ],
          scenario: {
            title: "One flat table vs a star",
            body: "A team imported a single 80-column export with product, customer and store details repeated on every sales row. The file was slow and measures disagreed with finance. Splitting it into a Sales fact table and four dimensions cut the model size by more than half, and every visual now filters through clear one-to-many relationships.",
          },
          mistakes: [
            { mistake: "Turning on bidirectional filtering everywhere to make a visual work.", fix: "Fix the model or the measure instead. Bidirectional filters cause ambiguity and slow queries." },
            { mistake: "Using the auto date/time hierarchy instead of a date table.", fix: "Create one marked date table and relate it to your fact dates." },
            { mistake: "Relating two fact tables directly.", fix: "Relate both to shared dimensions (conformed dimensions) such as Date and Product." },
          ],
          practice: [
            {
              title: "Design the model",
              prompt: "You have an Orders export with columns OrderID, OrderDate, CustomerName, CustomerCity, ProductName, Category, Quantity, UnitPrice. Describe the fact and dimension tables you would create and how they relate.",
              difficulty: "Medium",
              solution: "Fact table Orders (OrderID, DateKey, CustomerKey, ProductKey, Quantity, UnitPrice). Dimensions: Customer (CustomerKey, Name, City), Product (ProductKey, Name, Category) and a Date table. Relate each dimension's key one-to-many to Orders with single-direction filtering.",
            },
          ],
          interview: [
            { q: "Why is a star schema recommended in Power BI?", a: "It keeps facts and descriptions separate, so filters flow predictably from dimensions to facts, DAX stays simple, and the engine compresses data well. Flat tables repeat text, grow large, and make measures harder to write correctly." },
          ],
          summary: ["Facts in the centre, dimensions around them.", "Use one-to-many, single-direction relationships by default.", "Add a marked, continuous date table."],
        },
        quiz: [
          mc(
            "Which table should be on the 'one' side of a relationship with Sales?",
            ["Product, with a unique ProductKey per row", "Sales", "A table of daily sales totals", "Any table with fewer columns"],
            "The dimension side must have unique keys; the fact table holds many rows per key.",
          ),
          mc(
            "A slicer on Product[Category] filters a Sales visual. Which way is the filter travelling?",
            ["From the dimension (one side) to the fact (many side)", "From the fact to the dimension", "In both directions by default", "It doesn't travel through the relationship"],
            "Single-direction relationships filter from the one side to the many side.",
          ),
          tf("Bidirectional cross-filtering should be enabled on every relationship to avoid blank visuals.", false, "It causes ambiguity and slower queries. Use it only for specific cases."),
          ms(
            "Which belong in a dimension table rather than a fact table? Select all that apply.",
            [["Product category", true], ["Customer city", true], ["Quantity sold", false], ["Line amount", false]],
            "Descriptive attributes go in dimensions; numeric event values go in facts.",
          ),
        ],
      },
      {
        slug: "power-query-for-power-bi",
        title: "Shaping data in Power Query",
        summary: "Clean, combine and reshape data before it reaches the model.",
        minutes: 14,
        content: {
          objectives: [
            "Apply the most common Power Query transformations",
            "Choose between Merge and Append",
            "Understand query folding and why it matters for large sources",
          ],
          explanation: [
            "Power Query Editor (Home > Transform data) records each transformation as an applied step. Typical steps are removing columns you don't need, setting data types, filtering rows, replacing errors, splitting columns and unpivoting wide tables.",
            "Append stacks rows from tables with the same columns, such as yearly files. Merge joins two queries on key columns, like a SQL join. In a star schema you often merge only to look up a key, and keep descriptive columns in the dimension tables.",
            "When the source is a database, Power Query tries to translate your steps into a single native query, which is called query folding. Folding pushes work to the database, so refreshes are faster and only the needed rows travel. Some steps, like adding an index column or certain custom columns, can stop folding for the steps after them. Right-click a step and choose View Native Query to check.",
            "Remove columns and filter rows as early as possible. Fewer columns mean a smaller, faster model, and high-cardinality columns such as free-text comments or exact timestamps cost the most memory.",
          ],
          keyTerms: [
            { term: "Applied step", definition: "One recorded transformation in a Power Query query." },
            { term: "Query folding", definition: "Translating Power Query steps into a native source query so the source does the work." },
            { term: "Cardinality (column)", definition: "The number of distinct values in a column; high cardinality uses more memory." },
          ],
          scenario: {
            title: "A slow nightly refresh",
            body: "A report that loads three years of transactions from SQL Server took 40 minutes to refresh. The analyst found an early custom column that stopped query folding, so every row was downloaded before filtering. Moving the date filter and column removal before that step restored folding and the refresh dropped to four minutes.",
          },
          mistakes: [
            { mistake: "Loading every column 'just in case'.", fix: "Remove unused columns in Power Query; you can add them back later." },
            { mistake: "Splitting a date-time into separate columns late, keeping the full timestamp too.", fix: "Keep only the precision you need, such as a date column, to reduce cardinality." },
          ],
          interview: [
            { q: "What is query folding and how do you check it?", a: "It is Power Query translating steps into a native query so the source system filters and aggregates before data is sent. Right-click a step and see whether View Native Query is available; if it is greyed out, folding has stopped at or before that step." },
          ],
          summary: ["Shape data before it reaches the model.", "Append stacks, Merge joins.", "Keep query folding working and remove columns early."],
        },
        quiz: [
          mc(
            "What is query folding?",
            ["Power Query translating steps into a native query run by the source", "Combining several queries into one file", "Collapsing applied steps into a group", "Compressing data in the model"],
            "Folding pushes the work to the source system.",
          ),
          mc(
            "Three yearly sales files have identical columns. Which operation combines them into one table?",
            ["Append", "Merge", "Pivot", "Group By"],
            "Append stacks rows from tables with the same structure.",
          ),
          tf("Removing unused columns in Power Query usually makes the model smaller and faster.", true, "Fewer columns, especially high-cardinality ones, mean less memory."),
        ],
      },
    ],
  },
  {
    slug: "iterators",
    title: "Iterators and row context",
    summary: "Calculate row by row inside a measure with SUMX and friends.",
    lessons: [
      {
        slug: "sumx-row-context",
        title: "SUMX and row context",
        summary: "When SUM is not enough: evaluate an expression for each row, then aggregate.",
        minutes: 13,
        content: {
          objectives: [
            "Explain row context and how it differs from filter context",
            "Use SUMX, AVERAGEX and COUNTX to aggregate row-level expressions",
            "Avoid unnecessary calculated columns by using iterators",
          ],
          explanation: [
            "SUM can only add up a single column. If revenue is quantity times price and there is no revenue column, SUM(Sales[Quantity] * Sales[Price]) is not valid DAX. SUMX(Sales, Sales[Quantity] * Sales[Price]) goes through the Sales table row by row, multiplies quantity by price for that row, and adds the results.",
            "While an iterator works through rows it creates a row context, which means \"the current row\". Inside it, Sales[Quantity] refers to the current row's value. The iterator still respects the outer filter context, so it only visits the rows that the visual's filters allow.",
            "Iterators include SUMX, AVERAGEX, MINX, MAXX, COUNTX and RANKX. They are the measure-based alternative to adding a calculated column for every intermediate value, which keeps the model smaller.",
            "Note the difference from averaging: AVERAGEX(Sales, Sales[Quantity] * Sales[Price]) is the average line value, while DIVIDE(SUMX(...), COUNTROWS(Sales)) is the same thing written out. Neither equals average price, which would be weighted differently. Be clear about which average the business means.",
          ],
          syntax: "Revenue = SUMX ( Sales, Sales[Quantity] * Sales[Unit Price] )\nAvg Order Value =\nAVERAGEX ( VALUES ( Sales[OrderID] ), [Revenue] )",
          syntaxLanguage: "dax",
          keyTerms: [
            { term: "Iterator", definition: "A DAX function that evaluates an expression for each row of a table, then aggregates." },
            { term: "Row context", definition: "The current row while an iterator or calculated column is being evaluated." },
          ],
          examples: [
            { title: "Average order value", code: "Avg Order Value = AVERAGEX ( VALUES ( Sales[OrderID] ), [Revenue] )", language: "dax", note: "Iterates over distinct orders and averages each order's revenue, which is different from averaging line values." },
          ],
          mistakes: [
            { mistake: "Writing SUM(Sales[Qty] * Sales[Price]).", fix: "SUM accepts one column. Use SUMX for row-level expressions." },
            { mistake: "Adding a calculated column for every intermediate value.", fix: "Compute it inside an iterator measure unless you need it for slicing or relationships." },
          ],
          interview: [
            { q: "What's the difference between SUM and SUMX?", a: "SUM adds one column. SUMX iterates a table, evaluates an expression for each row in row context, and sums the results, so it can handle expressions like quantity times price." },
          ],
          summary: ["SUM adds a column; SUMX adds an expression evaluated per row.", "Iterators create row context inside the current filter context.", "Use iterator measures instead of extra calculated columns."],
        },
        quiz: [
          mc(
            "Sales has Quantity and Unit Price but no Revenue column. Which measure returns total revenue?",
            ["SUMX ( Sales, Sales[Quantity] * Sales[Unit Price] )", "SUM ( Sales[Quantity] * Sales[Unit Price] )", "SUM ( Sales[Quantity] ) * SUM ( Sales[Unit Price] )", "CALCULATE ( Sales[Quantity] * Sales[Unit Price] )"],
            "SUMX multiplies per row then adds. Multiplying two totals gives the wrong answer.",
          ),
          mc(
            "Two rows: Qty 2 at price 10, Qty 1 at price 40. What does SUM(Qty) * SUM(Price) return, and what is the true revenue?",
            ["150 vs true revenue 60", "60 vs true revenue 60", "50 vs true revenue 150", "150 vs true revenue 150"],
            "SUM(Qty)=3, SUM(Price)=50, product 150. The true revenue is 2×10 + 1×40 = 60.",
            { type: "output_prediction" },
          ),
          tf("An iterator ignores the filters applied by slicers.", false, "Iterators visit only the rows allowed by the current filter context."),
        ],
      },
    ],
  },
];

/** Power BI Advanced. */
export const powerBiAdvanced: CourseSeed = {
  slug: "power-bi-advanced",
  title: "Advanced DAX, Security and Performance",
  level: "advanced",
  summary: "Context transition, filter modifiers, dynamic ranking, row-level security and performance tuning.",
  description:
    "Master the parts of Power BI that separate a working report from a dependable one: how CALCULATE converts row context, which filter modifier to use when, dynamic top-N analysis, securing data with row-level security, and diagnosing slow reports. These are concept lessons with DAX you can try in Power BI Desktop; they do not run Power BI in the browser.",
  modules: [
    {
      slug: "advanced-dax",
      title: "Advanced DAX",
      summary: "Context transition, filter modifiers and ranking.",
      lessons: [
        {
          slug: "context-transition",
          title: "Context transition and variables",
          summary: "Why a measure inside an iterator behaves differently from a column expression.",
          minutes: 16,
          content: {
            objectives: [
              "Explain context transition in plain language",
              "Predict the result when a measure is used inside an iterator",
              "Use variables (VAR/RETURN) to make measures correct and readable",
            ],
            explanation: [
              "When CALCULATE runs inside a row context, it turns the current row into filters. This is context transition. Because every measure reference is implicitly wrapped in CALCULATE, referencing a measure inside an iterator triggers it automatically.",
              "Example: in AVERAGEX(Customer, [Revenue]), for each customer row, [Revenue] is evaluated with a filter for that customer, so it returns that customer's revenue. Without context transition, SUM(Sales[Amount]) inside the iterator would ignore the current customer and return the total for every row.",
              "Context transition filters on all columns of the current row. If the table has duplicate rows, they are treated as one filter and their values can be counted more than once. Iterate over a table with unique rows, such as a dimension or VALUES(column), to stay safe.",
              "Variables store a value once, at the point where they are defined, and make long measures readable. VAR is evaluated in the filter context where it is defined, not where it is used, so a variable defined outside CALCULATE is not changed by CALCULATE's filters.",
            ],
            syntax: "Avg Revenue per Customer =\nAVERAGEX ( Customer, [Revenue] )\n\nSales Growth % =\nVAR Curr = [Revenue]\nVAR Prev = CALCULATE ( [Revenue], DATEADD ( 'Date'[Date], -1, YEAR ) )\nRETURN DIVIDE ( Curr - Prev, Prev )",
            syntaxLanguage: "dax",
            keyTerms: [
              { term: "Context transition", definition: "CALCULATE converting the current row context into an equivalent filter context." },
              { term: "VAR / RETURN", definition: "DAX syntax to define named values in a measure and return a result." },
            ],
            examples: [
              { title: "Why the measure matters", code: "Wrong:  AVERAGEX ( Customer, SUM ( Sales[Amount] ) )   -- same grand total on every row\nRight:  AVERAGEX ( Customer, [Revenue] )                -- each customer's revenue", language: "dax", note: "The measure reference triggers context transition; the bare SUM does not." },
            ],
            mistakes: [
              { mistake: "Expecting a VAR to change when it is used inside CALCULATE.", fix: "Variables are evaluated where they are defined. Define them inside CALCULATE's expression if they must respond to its filters." },
              { mistake: "Iterating a fact table with duplicate rows and calling a measure.", fix: "Iterate a table of unique rows, such as a dimension or VALUES(), to avoid double counting." },
            ],
            interview: [
              { q: "Explain context transition.", a: "When CALCULATE is evaluated in a row context, for example a measure called inside an iterator, it converts the current row into filters on that row's columns. That's why AVERAGEX over Customer with a [Revenue] measure returns each customer's revenue rather than the grand total." },
            ],
            summary: ["CALCULATE turns row context into filters.", "Measure references trigger it inside iterators.", "Variables are evaluated where they are defined."],
          },
          quiz: [
            mc(
              "Customer has 3 rows; total revenue is 900, split 200, 300, 400. What does AVERAGEX(Customer, SUM(Sales[Amount])) return?",
              ["900", "300", "200", "Blank"],
              "Without context transition, SUM ignores the current customer and returns 900 for each row; the average of 900, 900, 900 is 900.",
              { type: "output_prediction" },
            ),
            mc(
              "Same data. What does AVERAGEX(Customer, [Revenue]) return, where Revenue = SUM(Sales[Amount])?",
              ["300", "900", "400", "100"],
              "The measure triggers context transition, giving 200, 300 and 400; their average is 300.",
              { type: "output_prediction" },
            ),
            tf("A variable defined before CALCULATE is re-evaluated using CALCULATE's filters.", false, "Variables are evaluated once, in the context where they are defined."),
          ],
        },
        {
          slug: "filter-modifiers",
          title: "ALL, ALLEXCEPT, REMOVEFILTERS and KEEPFILTERS",
          summary: "Choose the right way to remove or keep filters.",
          minutes: 14,
          content: {
            objectives: [
              "Use REMOVEFILTERS and ALL to compute totals and shares",
              "Use ALLEXCEPT to keep only some filters",
              "Explain how KEEPFILTERS changes a CALCULATE filter",
            ],
            explanation: [
              "Inside CALCULATE, REMOVEFILTERS(table or column) clears filters, which is how you get a denominator for percent of total. ALL does the same as a filter argument and can also return a table for iterators. REMOVEFILTERS is clearer when you only want to clear filters.",
              "ALLEXCEPT(table, column1, ...) removes all filters on a table except those on the listed columns. For example, share of category within region keeps the Region filter but clears everything else on the Geography table.",
              "By default, a boolean filter in CALCULATE such as Product[Color] = \"Red\" replaces any existing filter on Product[Color]. KEEPFILTERS(Product[Color] = \"Red\") intersects with the existing filter instead. In a visual showing Blue, the default returns red sales and KEEPFILTERS returns blank, because nothing is both blue and red.",
              "ALLSELECTED removes filters from inside the visual but keeps those from slicers and filters outside it. It is used for 'percent of what the user selected' calculations.",
            ],
            syntax: "% of All Categories =\nDIVIDE ( [Revenue], CALCULATE ( [Revenue], REMOVEFILTERS ( Product[Category] ) ) )\n\n% of Selected =\nDIVIDE ( [Revenue], CALCULATE ( [Revenue], ALLSELECTED ( Product[Category] ) ) )\n\nRed Only (respecting visual) =\nCALCULATE ( [Revenue], KEEPFILTERS ( Product[Color] = \"Red\" ) )",
            syntaxLanguage: "dax",
            keyTerms: [
              { term: "REMOVEFILTERS", definition: "Clears filters from a table or columns inside CALCULATE." },
              { term: "ALLEXCEPT", definition: "Removes all filters on a table except those on specified columns." },
              { term: "ALLSELECTED", definition: "Removes filters coming from inside the visual while keeping outer selections." },
              { term: "KEEPFILTERS", definition: "Makes a CALCULATE filter intersect with existing filters instead of replacing them." },
            ],
            scenario: {
              title: "Share of selected regions",
              body: "A sales director selects three regions in a slicer and wants each region's share of those three, not of the whole company. % of All uses REMOVEFILTERS and gives shares of the total company. % of Selected uses ALLSELECTED and adds up to 100% across the three chosen regions.",
            },
            mistakes: [
              { mistake: "Using ALL(Sales) when you only meant to clear the Category filter.", fix: "Clear the narrowest filter you need, such as REMOVEFILTERS(Product[Category])." },
              { mistake: "Being surprised a 'Red' measure shows red sales on the Blue row.", fix: "That's filter replacement. Use KEEPFILTERS if the visual's filter should still apply." },
            ],
            interview: [
              { q: "What is the difference between ALL and ALLSELECTED for a percent-of-total measure?", a: "ALL (or REMOVEFILTERS) ignores every filter on the column, so shares are of the grand total. ALLSELECTED keeps the user's slicer selections and only removes the visual's own grouping, so shares add up to 100% of what is selected." },
            ],
            summary: ["REMOVEFILTERS/ALL clear filters for totals.", "ALLEXCEPT keeps chosen filters.", "KEEPFILTERS intersects rather than replaces; ALLSELECTED respects slicers."],
          },
          quiz: [
            mc(
              "A slicer selects 3 of 8 regions. Which denominator makes the region shares add up to 100% across the 3?",
              ["CALCULATE([Revenue], ALLSELECTED(Geo[Region]))", "CALCULATE([Revenue], REMOVEFILTERS(Geo[Region]))", "CALCULATE([Revenue], ALL(Geo))", "[Revenue]"],
              "ALLSELECTED keeps the slicer selection while removing the per-row region filter.",
              { type: "scenario" },
            ),
            mc(
              "In a table with Color on rows, what does CALCULATE([Revenue], KEEPFILTERS(Product[Color] = \"Red\")) show on the Blue row?",
              ["Blank", "Red revenue", "Blue revenue", "Total revenue"],
              "KEEPFILTERS intersects Blue with Red, which matches no rows.",
              { type: "code_interpretation" },
            ),
            tf("ALLEXCEPT(Geo, Geo[Region]) removes all filters on the Geo table except the Region filter.", true, "That is exactly what ALLEXCEPT does."),
          ],
        },
        {
          slug: "dynamic-ranking",
          title: "Dynamic ranking and top N",
          summary: "Rank items for any selection and show the top performers.",
          minutes: 13,
          content: {
            objectives: [
              "Write a ranking measure with RANKX and ALLSELECTED",
              "Handle ties with the ties argument",
              "Combine a rank with a visual filter or TOPN for top-N reports",
            ],
            explanation: [
              "RANKX(table, expression, [value], [order], [ties]) evaluates the expression for each row of the table and returns the rank of the current value. RANKX(ALLSELECTED(Product[Product]), [Revenue]) ranks products by revenue among those currently selected.",
              "The table argument matters: without ALL or ALLSELECTED, the table contains only the current product, so every product is rank 1.",
              "Ties default to Skip (1, 2, 2, 4). Use Dense for 1, 2, 2, 3, which is often what business users expect for league tables.",
              "For a top-10 visual, either set the visual's Top N filter on the measure, or filter on Rank <= 10. TOPN(n, table, expression) returns a table of the top rows and is useful inside other calculations, such as revenue from the top 10 customers.",
            ],
            syntax: "Product Rank =\nRANKX ( ALLSELECTED ( Product[Product] ), [Revenue], , DESC, DENSE )\n\nTop 10 Customer Revenue =\nCALCULATE ( [Revenue], TOPN ( 10, ALL ( Customer[Customer] ), [Revenue] ) )",
            syntaxLanguage: "dax",
            keyTerms: [
              { term: "RANKX", definition: "Returns the rank of a value among the values of an expression over a table." },
              { term: "TOPN", definition: "Returns the top N rows of a table by an expression." },
              { term: "Dense ranking", definition: "Ties share a rank and the next rank is not skipped (1, 2, 2, 3)." },
            ],
            mistakes: [
              { mistake: "RANKX(Product[Product], ...) without ALL/ALLSELECTED.", fix: "Wrap the table so it contains all competing products, not just the current one." },
              { mistake: "Ranking blank products.", fix: "Return BLANK() when [Revenue] is blank, so empty items don't get a rank." },
            ],
            interview: [
              { q: "Every product shows rank 1. What's wrong?", a: "The RANKX table argument only contains the current product because of the visual's filter. Use ALL or ALLSELECTED on the product column so it ranks against all products." },
            ],
            summary: ["RANKX needs a table of all competitors.", "Choose Dense ties for league tables.", "Use TOPN for top-N calculations inside measures."],
          },
          quiz: [
            mc(
              "Every product shows rank 1. Which change fixes RANKX(Product[Product], [Revenue])?",
              ["Use ALLSELECTED(Product[Product]) as the table", "Change DESC to ASC", "Use SUM instead of the measure", "Add KEEPFILTERS"],
              "The table must contain all products being compared, not just the current one.",
            ),
            mc(
              "Revenues 500, 400, 400, 300 ranked descending with DENSE ties. What rank does 300 get?",
              ["3", "4", "2", "1"],
              "Dense ranking: 500→1, 400→2, 400→2, 300→3.",
              { type: "output_prediction" },
            ),
            tf("TOPN returns a table, so it is typically used as a filter or inside an iterator.", true, "TOPN returns the top rows, not a single value."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A measure must show each region's share of the regions picked in a slicer, and a rank among them. Which pair of functions fits?",
          ["ALLSELECTED for the share and RANKX over ALLSELECTED for the rank", "ALL for both", "SUM and COUNT", "RELATED and LOOKUPVALUE"],
          "ALLSELECTED respects the user's selection for both calculations.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "security-and-performance",
      title: "Security and performance",
      summary: "Protect data with row-level security and keep reports fast.",
      lessons: [
        {
          slug: "row-level-security",
          title: "Row-level security",
          summary: "Show each user only the rows they are allowed to see.",
          minutes: 14,
          content: {
            objectives: [
              "Create static and dynamic row-level security roles",
              "Use USERPRINCIPALNAME() for dynamic security",
              "Test roles and understand what RLS does not protect",
            ],
            explanation: [
              "Row-level security (RLS) filters data by user. In Power BI Desktop, Modeling > Manage roles lets you define roles with DAX filter expressions on tables. In the Power BI service, you assign users or groups to those roles on the dataset's Security page.",
              "A static role hard-codes a value, such as [Region] = \"North\". This needs one role per region. Dynamic RLS uses a mapping table of users and the regions they can see, with a filter like [Email] = USERPRINCIPALNAME(). One role then serves everyone, and access is managed by editing the mapping table.",
              "Filters applied by RLS flow through relationships just like slicers, so securing a dimension table such as Region also filters related fact tables. Make sure the relationships go in the direction that lets the security filter reach the facts.",
              "Use Modeling > View as to test a role or impersonate a user before publishing. RLS applies to users with the Viewer role in a workspace; Admins, Members and Contributors can see all data. It filters rows, not columns; use object-level security to hide tables or columns.",
            ],
            syntax: "Role: Regional managers\nTable: UserRegion\nFilter: [Email] = USERPRINCIPALNAME ()\n\nUserRegion (Email, Region) → Region (Region) → Sales",
            syntaxLanguage: "dax",
            keyTerms: [
              { term: "Row-level security (RLS)", definition: "Restricting which rows a user can see through DAX filters attached to roles." },
              { term: "Dynamic RLS", definition: "RLS driven by a mapping table and the signed-in user's identity." },
              { term: "USERPRINCIPALNAME()", definition: "Returns the signed-in user's sign-in name, usually their email address." },
            ],
            scenario: {
              title: "One report for 40 managers",
              body: "Instead of publishing 40 copies of a sales report, the company maintains a UserRegion table from HR data. A single dynamic role filters by USERPRINCIPALNAME(). When a manager moves region, HR updates the mapping and the next refresh changes what they see.",
            },
            mistakes: [
              { mistake: "Testing RLS while signed in as a workspace Admin.", fix: "Admins bypass RLS. Use View as, or test with a Viewer account." },
              { mistake: "Securing a table whose filter can't reach the fact table.", fix: "Check relationship directions so the security filter propagates to the facts." },
              { mistake: "Relying on RLS to hide a sensitive column.", fix: "RLS filters rows; use object-level security for columns and tables." },
            ],
            interview: [
              { q: "How do you implement dynamic row-level security?", a: "Create a mapping table of user emails to the entities they can see, relate it to the relevant dimension, and create a role with a filter like [Email] = USERPRINCIPALNAME(). Assign users to the role in the service and test with View as." },
            ],
            summary: ["Roles hold DAX filters; users are assigned in the service.", "Dynamic RLS uses a mapping table and USERPRINCIPALNAME().", "Admins and Members bypass RLS; test with View as."],
          },
          quiz: [
            mc(
              "Which function makes RLS dynamic per signed-in user?",
              ["USERPRINCIPALNAME()", "SELECTEDVALUE()", "RELATED()", "TODAY()"],
              "It returns the signed-in user's identity for comparison with a mapping table.",
            ),
            tf("A workspace Admin sees only the rows allowed by the RLS role they are assigned to.", false, "Admins, Members and Contributors bypass RLS in that workspace."),
            mc(
              "40 managers each need to see only their region. What's the most maintainable design?",
              ["One dynamic role with a user-to-region mapping table", "40 static roles", "40 separate reports", "A slicer users can change"],
              "A mapping table means access changes are data updates, not model edits.",
              { type: "business_case" },
            ),
          ],
        },
        {
          slug: "performance-tuning",
          title: "Diagnosing slow reports",
          summary: "Find where time goes and fix the model, the DAX or the visuals.",
          minutes: 15,
          content: {
            objectives: [
              "Use Performance Analyzer to find slow visuals",
              "Reduce model size by removing columns and lowering cardinality",
              "Recognise common DAX and report-design causes of slowness",
            ],
            explanation: [
              "Start with Performance Analyzer (View > Performance Analyzer). Record, refresh the visuals, and it shows the time each visual spends on the DAX query, rendering and other work. Copy a slow query into DAX Studio to see more detail.",
              "Import-mode models are stored in the VertiPaq engine, which compresses each column. Columns with many distinct values compress poorly. Remove columns you don't use, split date-times into a date (and a time only if needed), round decimals that don't need precision, and avoid long text keys.",
              "In DAX, use variables to avoid computing the same expression twice, prefer filtering columns over whole tables in CALCULATE (Product[Color] = \"Red\" rather than FILTER(Product, ...)), and use DIVIDE for safe division. Iterating large fact tables with complex expressions is a common hotspot.",
              "Report design matters too. Each visual sends at least one query, so a page with 30 visuals is slow even with a perfect model. Reduce visuals per page, use bookmarks or drill-through for detail, and avoid tables with thousands of visible rows.",
            ],
            steps: [
              { title: "Measure", body: "Open Performance Analyzer, start recording and refresh visuals." },
              { title: "Locate", body: "Sort by duration and check whether DAX query or visual display dominates." },
              { title: "Fix the model", body: "Remove unused columns, reduce cardinality and fix relationships." },
              { title: "Fix the DAX", body: "Use variables and column filters; simplify iterators." },
              { title: "Fix the page", body: "Fewer visuals, less detail per visual, drill-through for the rest." },
            ],
            keyTerms: [
              { term: "Performance Analyzer", definition: "A Power BI Desktop pane that times each visual's query and rendering." },
              { term: "VertiPaq", definition: "The in-memory columnar engine that stores Import-mode data." },
              { term: "DAX Studio", definition: "A free external tool for analysing and timing DAX queries." },
            ],
            mistakes: [
              { mistake: "Optimising DAX when the slow part is visual rendering.", fix: "Check Performance Analyzer's breakdown before changing anything." },
              { mistake: "Keeping a transaction timestamp to the second for daily reporting.", fix: "Store a date column; precision you don't need costs memory." },
            ],
            interview: [
              { q: "A report page takes 15 seconds to load. How do you approach it?", a: "Use Performance Analyzer to find which visuals are slow and whether the time is in the DAX query or rendering. Then fix the biggest cause: reduce model size and cardinality, rewrite expensive measures with variables and simple filters, or cut the number of visuals on the page." },
            ],
            summary: ["Measure first with Performance Analyzer.", "Smaller, lower-cardinality models are faster.", "Fewer visuals per page and simpler DAX help most."],
          },
          quiz: [
            mc(
              "Which tool in Power BI Desktop shows how long each visual takes to query and render?",
              ["Performance Analyzer", "Manage roles", "Query Dependencies", "Selection pane"],
              "Performance Analyzer records timings per visual.",
            ),
            ms(
              "Which changes typically reduce model size? Select all that apply.",
              [["Removing unused columns", true], ["Replacing a date-time column with a date column", true], ["Adding a calculated column with a unique ID per row", false], ["Rounding a high-precision decimal you don't need", true]],
              "Fewer and lower-cardinality columns compress better. A unique per-row column adds cardinality.",
            ),
            tf("A page with many visuals can be slow even if every measure is efficient.", true, "Each visual issues its own queries and must render."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A dataset must let 200 store managers see only their own store, and loads slowly. Which pair of changes addresses both?",
          ["Dynamic RLS with a user-store table, and removing unused high-cardinality columns", "200 static roles, and adding more visuals", "Publishing to a public link, and DirectQuery everywhere", "Bidirectional filters on every relationship"],
          "Dynamic RLS scales to many users; trimming columns shrinks the model.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
