import { mc, ms, tf, type CourseSeed } from "../seed-types";

/** Advanced Excel: modern formulas, data preparation and modelling, decision analysis. */
export const excelAdvanced: CourseSeed = {
  slug: "excel-advanced",
  title: "Advanced Excel for Analysts",
  level: "advanced",
  summary: "LET, LAMBDA, dynamic arrays, Power Query, the Data Model and what-if analysis.",
  description:
    "Build workbooks that scale and stay correct: readable formulas with LET and LAMBDA, multi-condition dynamic arrays, repeatable data preparation with Power Query, relational models with Power Pivot, and decision analysis with Goal Seek and data tables. Examples assume Microsoft 365; features that need a specific version are noted.",
  modules: [
    {
      slug: "modern-formulas",
      title: "Modern formulas",
      summary: "Write formulas that are short, readable and reusable.",
      lessons: [
        {
          slug: "let-and-lambda",
          title: "LET and LAMBDA",
          summary: "Name parts of a formula and turn repeated logic into your own functions.",
          minutes: 15,
          content: {
            objectives: [
              "Use LET to name intermediate results inside a formula",
              "Explain why LET makes formulas faster and easier to audit",
              "Create a reusable LAMBDA function with the Name Manager",
            ],
            explanation: [
              "LET assigns names to values or calculations inside a single formula. Its form is LET(name1, value1, [name2, value2, ...], calculation). Each name can use the names defined before it, and the last argument is the result.",
              "Naming a sub-calculation means Excel evaluates it once, even if the result uses it several times. That makes long formulas faster and, more importantly, readable: a reviewer sees revenue, cost and margin instead of the same SUMIFS repeated three times.",
              "LAMBDA lets you define a custom function from a formula. LAMBDA(parameter1, ..., calculation) on its own returns a #CALC! error in a cell, because it has not been given inputs. Save it in Formulas > Name Manager under a name such as MARGINPCT, and it can then be used like any built-in function: =MARGINPCT(B2, C2).",
              "LET is available in Microsoft 365 and Excel 2021. LAMBDA needs Microsoft 365 or Excel 2024. Workbooks that use them will show errors in older versions, so check who will open the file before relying on them.",
            ],
            syntax: '=LET(\n  revenue, SUMIFS(Sales[Amount], Sales[Region], F2),\n  cost,    SUMIFS(Sales[Cost],   Sales[Region], F2),\n  IF(revenue = 0, "", (revenue - cost) / revenue)\n)\n\nName Manager → MARGINPCT:\n=LAMBDA(revenue, cost, IF(revenue = 0, "", (revenue - cost) / revenue))',
            syntaxLanguage: "excel",
            keyTerms: [
              { term: "LET", definition: "A function that assigns names to calculation results within one formula." },
              { term: "LAMBDA", definition: "A function that defines a custom, reusable function from parameters and a calculation." },
              { term: "Name Manager", definition: "The Excel dialog (Formulas tab) where named ranges, constants and LAMBDA functions are stored." },
            ],
            examples: [
              {
                title: "Before and after LET",
                code: "Before:\n=IF(SUMIFS(Sales[Amount],Sales[Region],F2)=0,\"\",(SUMIFS(Sales[Amount],Sales[Region],F2)-SUMIFS(Sales[Cost],Sales[Region],F2))/SUMIFS(Sales[Amount],Sales[Region],F2))\n\nAfter:\n=LET(rev,SUMIFS(Sales[Amount],Sales[Region],F2), cost,SUMIFS(Sales[Cost],Sales[Region],F2), IF(rev=0,\"\",(rev-cost)/rev))",
                language: "excel",
                note: "The first version calculates revenue three times. The LET version calculates it once and reads like a sentence.",
              },
            ],
            scenario: {
              title: "A finance team's margin formula",
              body: "A finance analyst maintains a regional report where margin % is calculated in 40 places with slightly different formulas. They define one LAMBDA, MARGINPCT, in the Name Manager and replace every copy. When the business later decides that zero-revenue regions should show \"n/a\" instead of a blank, the analyst changes the LAMBDA once and every cell updates.",
            },
            mistakes: [
              { mistake: "Typing a LAMBDA directly in a cell and expecting a result.", fix: "Either call it immediately, e.g. =LAMBDA(x, x*2)(5), or save it in the Name Manager and call it by name." },
              { mistake: "Using a LET name before it is defined.", fix: "Names are evaluated in order; define each name before any later name or the final calculation uses it." },
              { mistake: "Sharing a LAMBDA workbook with colleagues on Excel 2019.", fix: "Check versions first. Older Excel shows #NAME? for LET and LAMBDA." },
            ],
            practice: [
              {
                title: "Refactor a commission formula",
                prompt: "A cell calculates commission as =IF(SUMIFS(Sales[Amount],Sales[Rep],A2)>50000, SUMIFS(Sales[Amount],Sales[Rep],A2)*0.05, SUMIFS(Sales[Amount],Sales[Rep],A2)*0.03). Rewrite it with LET so the total is calculated once.",
                difficulty: "Medium",
                hint: "Name the SUMIFS result, then use the name in the IF.",
                solution: "=LET(total, SUMIFS(Sales[Amount], Sales[Rep], A2), IF(total > 50000, total * 0.05, total * 0.03))",
                explanation: "The total is evaluated once and the business rule is easy to read and change.",
              },
            ],
            interview: [
              { q: "How would you make a long, repeated Excel formula easier to maintain?", a: "Use LET to name the repeated parts so they are calculated once and read clearly. If the same logic is used across the workbook, wrap it in a named LAMBDA so there is a single definition to change." },
            ],
            summary: ["LET names intermediate results and evaluates each once.", "LAMBDA turns a formula into a reusable function saved in the Name Manager.", "Both need recent Excel versions."],
          },
          quiz: [
            mc(
              "What does this formula return?",
              ["30", "15", "#CALC!", "#NAME?"],
              "x is 5, y is x * 2 = 10, and the result is x + y + 15 = 30.",
              { type: "output_prediction", code: "=LET(x, 5, y, x * 2, x + y + 15)", codeLanguage: "excel" },
            ),
            mc(
              "Why does a formula using LET often calculate faster than the same formula without it?",
              ["A named sub-calculation is evaluated once and reused", "LET switches Excel to manual calculation", "LET caches results between workbook sessions", "LET runs on the GPU"],
              "Repeated expressions are evaluated once when given a name.",
            ),
            tf("Typing =LAMBDA(x, x*2) into a cell returns a reusable function result of 0.", false, "Without inputs, a LAMBDA in a cell returns #CALC!. Save it with a name or call it with arguments."),
            mc(
              "Where do you save a LAMBDA so it can be used like =MARGINPCT(B2, C2) throughout the workbook?",
              ["Formulas > Name Manager", "Data > Data Validation", "File > Options > Add-ins", "Home > Conditional Formatting"],
              "A LAMBDA becomes a workbook function when it is defined as a name.",
            ),
          ],
        },
        {
          slug: "advanced-dynamic-arrays",
          title: "Advanced dynamic arrays",
          summary: "Filter with several conditions, sort by other columns and build self-updating reports.",
          minutes: 15,
          content: {
            objectives: [
              "Combine conditions in FILTER with * (AND) and + (OR)",
              "Sort a filtered result with SORTBY and take the top N with TAKE",
              "Reference a spilled range with the # operator",
            ],
            explanation: [
              "Dynamic array formulas return several values that spill into neighbouring cells. FILTER(array, include, [if_empty]) keeps the rows where the include argument is TRUE.",
              "To combine conditions, multiply them for AND and add them for OR. (Sales[Region]=\"North\")*(Sales[Amount]>1000) is 1 only when both are true. (Sales[Region]=\"North\")+(Sales[Region]=\"South\") is at least 1 when either is true. Wrap each condition in brackets.",
              "SORTBY sorts one array by another, which SORT cannot do when the sort column is not part of the output. TAKE(array, n) keeps the first n rows, so TAKE(SORTBY(...), 5) gives a top-five list that updates when the data changes.",
              "Refer to an entire spilled result with the spill operator: if a FILTER starts in H2, H2# means \"whatever H2 spilled\". Charts, data validation lists and other formulas can point at H2# and grow or shrink with it. If anything blocks the spill area, the formula shows #SPILL!.",
            ],
            syntax: "=TAKE(\n  SORTBY(\n    FILTER(Sales[[Rep]:[Amount]], (Sales[Region]=\"North\") * (Sales[Amount]>1000), \"No rows\"),\n    FILTER(Sales[Amount], (Sales[Region]=\"North\") * (Sales[Amount]>1000)), -1\n  ),\n5)",
            syntaxLanguage: "excel",
            keyTerms: [
              { term: "Spill", definition: "When a formula returns several values that fill adjacent cells automatically." },
              { term: "Spill operator (#)", definition: "A reference to the whole spilled range of a formula, such as H2#." },
              { term: "#SPILL!", definition: "The error shown when cells in the spill area are not empty." },
            ],
            examples: [
              { title: "OR condition", code: "=FILTER(Orders, (Orders[Status]=\"Late\") + (Orders[Status]=\"Lost\"), \"None\")", language: "excel", note: "Returns orders that are late or lost." },
              { title: "Unique list for a drop-down", code: "=SORT(UNIQUE(Sales[Region]))  → in H2\nData validation source: =H2#", language: "excel", note: "The drop-down updates automatically when a new region appears." },
            ],
            scenario: {
              title: "A self-updating top-sellers panel",
              body: "A sales manager wants the five biggest North-region deals over 1,000 on the dashboard every morning. One TAKE(SORTBY(FILTER(...))) formula replaces a manual sort-and-copy routine. When new rows are added to the Sales table, the panel updates on recalculation.",
            },
            mistakes: [
              { mistake: "Using AND() inside FILTER.", fix: "AND returns a single TRUE/FALSE for the whole range. Multiply bracketed conditions instead." },
              { mistake: "Leaving values in the cells below a dynamic array.", fix: "Clear the spill area or move the formula; #SPILL! tells you something is in the way." },
              { mistake: "Omitting if_empty in FILTER.", fix: "Without it, no matching rows gives #CALC!. Add a message such as \"No rows\"." },
            ],
            practice: [
              {
                title: "Late or high-value orders",
                prompt: "Write a FILTER that returns rows of the Orders table where Status is \"Late\" OR Value is above 5,000, showing \"None\" if nothing matches.",
                difficulty: "Medium",
                hint: "Add the two bracketed conditions together.",
                solution: "=FILTER(Orders, (Orders[Status]=\"Late\") + (Orders[Value]>5000), \"None\")",
              },
            ],
            interview: [
              { q: "How do you express AND and OR conditions in FILTER?", a: "Multiply bracketed conditions for AND, because TRUE*TRUE is 1 and anything with FALSE is 0. Add them for OR, because any TRUE makes the sum at least 1. AND() and OR() functions do not work because they collapse the whole array to one value." },
            ],
            summary: ["Multiply conditions for AND, add them for OR.", "SORTBY sorts by a column not in the output; TAKE keeps the top N.", "H2# refers to everything H2 spilled."],
          },
          quiz: [
            mc(
              "Which include argument keeps rows where Region is North AND Amount is over 1,000?",
              ['(Sales[Region]="North")*(Sales[Amount]>1000)', 'AND(Sales[Region]="North", Sales[Amount]>1000)', '(Sales[Region]="North")+(Sales[Amount]>1000)', 'Sales[Region]="North" & Sales[Amount]>1000'],
              "Multiplying arrays of TRUE/FALSE gives 1 only where both are TRUE. AND() returns a single value for the whole range.",
            ),
            mc(
              "A FILTER in H2 returns 12 rows. What does =ROWS(H2#) return?",
              ["12", "1", "#REF!", "It depends on the column count"],
              "H2# refers to the full spilled range, which has 12 rows.",
              { type: "output_prediction" },
            ),
            tf("#SPILL! means the formula's spill range is blocked by non-empty cells.", true, "Clear the cells in the way or move the formula."),
            ms(
              "Which functions return dynamic arrays that can spill? Select all that apply.",
              [["FILTER", true], ["UNIQUE", true], ["SORTBY", true], ["VLOOKUP with one lookup value", false]],
              "FILTER, UNIQUE and SORTBY return arrays. A VLOOKUP with a single lookup value returns one value.",
            ),
          ],
        },
        {
          slug: "index-match-xmatch",
          title: "Two-way lookups with INDEX and XMATCH",
          summary: "Find a value at the intersection of a row and a column, in any Excel version.",
          minutes: 12,
          content: {
            objectives: [
              "Use INDEX with MATCH or XMATCH for a two-way lookup",
              "Choose match types for exact, next-smaller and next-larger matches",
              "Explain when INDEX/MATCH is preferable to XLOOKUP",
            ],
            explanation: [
              "INDEX(array, row_num, [column_num]) returns the value at a position. MATCH(lookup_value, lookup_array, 0) returns the position of an exact match. Together, INDEX(range, MATCH(...), MATCH(...)) finds the value where a row label and a column label meet, such as a product's sales in a given month.",
              "XMATCH is the modern MATCH. It matches exactly by default and can search from the end (search_mode -1) or return the next smaller or larger item (match_mode -1 or 1), which is useful for tiered rates and price bands.",
              "INDEX/MATCH works in every version of Excel, so it is still the safe choice for workbooks shared with people on older versions. XLOOKUP is simpler for one-way lookups when everyone has Microsoft 365 or Excel 2021 and later.",
            ],
            syntax: "=INDEX(SalesGrid, XMATCH($H$2, Products), XMATCH($H$3, Months))\n\nOlder Excel:\n=INDEX(SalesGrid, MATCH($H$2, Products, 0), MATCH($H$3, Months, 0))",
            syntaxLanguage: "excel",
            keyTerms: [
              { term: "INDEX", definition: "Returns the value at a given row (and column) position in a range." },
              { term: "MATCH / XMATCH", definition: "Return the position of a value in a range." },
              { term: "Match type", definition: "Whether a lookup needs an exact match or the nearest smaller or larger value." },
            ],
            examples: [
              { title: "Tiered commission rate", code: "Thresholds in A2:A5: 0, 10000, 25000, 50000\nRates in B2:B5:      2%, 3%, 4%, 5%\n=INDEX(B2:B5, XMATCH(F2, A2:A5, -1))", language: "excel", note: "match_mode -1 finds the largest threshold not above F2. For 30,000 it returns 4%." },
            ],
            scenario: {
              title: "A pricing matrix",
              body: "A logistics company keeps shipping prices in a grid of weight bands (rows) by delivery zones (columns). A two-way INDEX/XMATCH picks the price for any parcel's weight band and zone, and the formula keeps working when a new zone column is inserted.",
            },
            mistakes: [
              { mistake: "Leaving out the 0 in MATCH.", fix: "MATCH defaults to approximate match on sorted data. Always pass 0 for exact matches." },
              { mistake: "Row and column ranges that don't line up with the grid.", fix: "The row-label range must have as many cells as the grid has rows, and the column-label range as many as it has columns." },
            ],
            interview: [
              { q: "Why do some analysts still use INDEX/MATCH when XLOOKUP exists?", a: "It works in every Excel version, handles two-way lookups naturally, and is familiar to many reviewers. XLOOKUP is simpler for one-way lookups when everyone has a recent version." },
            ],
            summary: ["INDEX returns a value at a position; MATCH/XMATCH find positions.", "Combine two matches for a row-and-column lookup.", "Use exact match (0) unless you need tiers."],
          },
          quiz: [
            mc(
              "Thresholds are 0, 10000, 25000, 50000 and rates are 2%, 3%, 4%, 5%. What does =INDEX(Rates, XMATCH(30000, Thresholds, -1)) return?",
              ["4%", "5%", "3%", "#N/A"],
              "match_mode -1 returns the next smaller item when there is no exact match: 25,000, which maps to 4%.",
              { type: "output_prediction" },
            ),
            tf("MATCH(value, range) without a third argument performs an exact match.", false, "The default match_type is 1, an approximate match that expects sorted data. Use 0 for exact."),
            mc(
              "Which formula returns March sales for Product B from a grid with products in rows and months in columns?",
              ["=INDEX(Grid, MATCH(\"B\", Products, 0), MATCH(\"Mar\", Months, 0))", "=INDEX(Grid, MATCH(\"Mar\", Months, 0), MATCH(\"B\", Products, 0))", "=MATCH(\"B\", Grid, 0)", "=VLOOKUP(\"B\", Months, 3, FALSE)"],
              "INDEX takes the row position first, then the column position.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Which approach best keeps a repeated 3-step calculation consistent across 50 cells?",
          ["A named LAMBDA function", "Copying the formula and editing each copy", "A macro that rewrites the cells", "A PivotTable"],
          "A single LAMBDA definition is used everywhere and changed in one place.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "data-prep-and-modelling",
      title: "Data preparation and modelling",
      summary: "Repeatable cleaning with Power Query and relational models with Power Pivot.",
      lessons: [
        {
          slug: "power-query-essentials",
          title: "Power Query essentials",
          summary: "Import, clean and combine data with steps that re-run on refresh.",
          minutes: 16,
          content: {
            objectives: [
              "Explain what Power Query does and why its steps are repeatable",
              "Apply common transformations: types, splitting, removing duplicates and unpivoting",
              "Combine tables with Append and Merge",
            ],
            explanation: [
              "Power Query (Data > Get & Transform Data) loads data from files, folders, databases and the web, and records every cleaning action as a step. The steps are stored as a query written in the M language. When the source changes, Data > Refresh All re-runs the same steps, so monthly cleaning becomes a single click.",
              "Common steps include setting data types, removing blank rows, trimming spaces, splitting a column by a delimiter, replacing values, removing duplicates and filtering. Each appears in the Applied Steps pane, where you can rename, reorder or delete it.",
              "Unpivot turns wide data (one column per month) into long data (a Month column and a Value column). Long data is what PivotTables, charts and models expect, so unpivoting is one of the most valuable Power Query steps.",
              "Append stacks tables with the same columns, such as twelve monthly files. Merge joins two tables on a key, like a lookup, and offers join kinds such as Left Outer (keep all rows from the first table) and Inner (keep only matches).",
            ],
            steps: [
              { title: "Get data", body: "Data > Get Data > From File > From Folder, then choose the folder holding the monthly CSV files." },
              { title: "Combine", body: "Choose Combine & Transform so every file is appended into one table." },
              { title: "Clean", body: "Set data types, trim text, remove blank rows and duplicates." },
              { title: "Reshape", body: "Select the ID columns and choose Unpivot Other Columns to turn months into rows." },
              { title: "Load", body: "Close & Load to a table, or to the Data Model for large data." },
            ],
            keyTerms: [
              { term: "Applied Steps", definition: "The recorded list of transformations in a query, re-run on every refresh." },
              { term: "Unpivot", definition: "Turning column headers into values in a new column, making wide data long." },
              { term: "Append", definition: "Stacking rows from tables with the same structure." },
              { term: "Merge", definition: "Joining two tables on matching key columns." },
            ],
            scenario: {
              title: "Monthly branch reports",
              body: "A retail chain receives a CSV from each of 30 branches every month, each with the months as columns. An analyst builds one Power Query that combines the folder, fixes types, trims store names and unpivots the months. Next month they drop the new files in the folder and press Refresh All. A task that took half a day now takes a minute, and the steps are the same every time.",
            },
            mistakes: [
              { mistake: "Cleaning data by hand in the sheet after loading it.", fix: "Do all cleaning in Power Query so it repeats on refresh." },
              { mistake: "Changing type before removing header or total rows.", fix: "Remove stray rows first; otherwise text in a number column becomes an error." },
              { mistake: "Using an Inner merge when you meant to keep every row.", fix: "Use Left Outer to keep all rows of the first table and fill gaps with null." },
            ],
            practice: [
              {
                title: "Plan a transformation",
                prompt: "A sheet has columns Store, Jan, Feb, Mar with sales values. List the Power Query steps to produce a table with columns Store, Month and Sales.",
                difficulty: "Easy",
                solution: "Load the table into Power Query, select Store, choose Transform > Unpivot Other Columns, rename Attribute to Month and Value to Sales, set Sales to a number type, then Close & Load.",
              },
            ],
            interview: [
              { q: "What is the advantage of Power Query over cleaning data with formulas?", a: "The transformations are recorded as steps and re-run on refresh, so the process is repeatable, auditable and does not depend on someone repeating manual edits. It also handles combining many files and reshaping data, which formulas do poorly." },
            ],
            summary: ["Power Query records cleaning steps that re-run on refresh.", "Unpivot makes wide data long.", "Append stacks tables; Merge joins them on a key."],
          },
          quiz: [
            mc(
              "Monthly sales arrive with one column per month. Which step converts it to a Month column and a Sales column?",
              ["Unpivot Other Columns", "Pivot Column", "Transpose", "Group By"],
              "Unpivot turns column headers into values in a new column.",
              { type: "scenario" },
            ),
            mc(
              "Which merge kind keeps every row of the first table, whether or not it has a match?",
              ["Left Outer", "Inner", "Right Anti", "Left Anti"],
              "Left Outer keeps all rows from the first table and fills missing matches with null.",
            ),
            tf("After building a Power Query, new data in the source is processed with the same steps when you refresh.", true, "Applied Steps re-run on every refresh."),
            mc(
              "Twelve monthly files have identical columns. Which operation stacks them into one table?",
              ["Append", "Merge", "Unpivot", "Split Column"],
              "Append adds the rows of tables with the same structure.",
            ),
          ],
        },
        {
          slug: "data-model-power-pivot",
          title: "The Data Model and Power Pivot",
          summary: "Relate tables instead of flattening them, and write measures in DAX.",
          minutes: 15,
          content: {
            objectives: [
              "Explain why relating tables beats copying columns with lookups",
              "Create a relationship between a fact table and a dimension table",
              "Write a simple DAX measure for a PivotTable",
            ],
            explanation: [
              "The Data Model is an in-memory database inside the workbook. Tables loaded to it are compressed, so it can hold millions of rows, far beyond a worksheet's 1,048,576-row limit.",
              "Instead of pulling Category into the Sales table with XLOOKUP, you relate Sales[ProductID] to Products[ProductID]. A PivotTable built on the Data Model can then use fields from both tables. This is the same star-schema design used in Power BI: fact tables of events (sales, orders) related to dimension tables of descriptions (products, customers, dates).",
              "Power Pivot (enable it in File > Options > Add-ins > COM Add-ins) lets you manage the model and write measures in DAX, the same formula language as Power BI. A measure such as Total Sales := SUM(Sales[Amount]) is calculated for each cell of the PivotTable in its filter context.",
              "Power Pivot is included in Microsoft 365 and most desktop editions of Excel for Windows. It is not available in Excel for the web or Excel for Mac.",
            ],
            syntax: "Total Sales := SUM ( Sales[Amount] )\nMargin % := DIVIDE ( SUM ( Sales[Amount] ) - SUM ( Sales[Cost] ), SUM ( Sales[Amount] ) )",
            syntaxLanguage: "dax",
            keyTerms: [
              { term: "Data Model", definition: "An in-memory, compressed database of related tables inside an Excel workbook." },
              { term: "Fact table", definition: "A table of events or transactions with numeric values and keys, such as sales lines." },
              { term: "Dimension table", definition: "A table that describes the keys in a fact table, such as products or customers." },
              { term: "Measure", definition: "A DAX calculation evaluated in the PivotTable's current filter context." },
            ],
            scenario: {
              title: "Five million transactions",
              body: "An e-commerce analyst needs to analyse 5 million order lines, which won't fit on a worksheet. They load orders, products and customers to the Data Model through Power Query, relate them on their IDs and write Total Sales and Margin % measures. A PivotTable then slices margin by category and customer segment in seconds.",
            },
            mistakes: [
              { mistake: "Using a calculated column for a ratio.", fix: "Ratios such as margin % should be measures so they aggregate correctly for any selection." },
              { mistake: "Relating two tables on columns with duplicate values on both sides.", fix: "The dimension side should have unique keys. Fix duplicates in Power Query first." },
            ],
            interview: [
              { q: "When would you use the Data Model instead of lookups on a worksheet?", a: "When the data is large, comes from several related tables, or needs measures that aggregate correctly at every level. Relationships avoid duplicating columns and the model compresses data well beyond the worksheet row limit." },
            ],
            summary: ["The Data Model holds large related tables in memory.", "Relate facts to dimensions instead of copying columns.", "Write measures in DAX for PivotTables."],
          },
          quiz: [
            tf("A table loaded to the Data Model is limited to 1,048,576 rows, the same as a worksheet.", false, "The Data Model is a compressed in-memory store and can hold many millions of rows."),
            mc(
              "In a sales model, which is the dimension table?",
              ["Products, with one row per product", "Sales, with one row per order line", "A PivotTable", "A measure"],
              "Dimension tables describe the keys used in the fact table.",
            ),
            mc(
              "Why should Margin % be a measure and not a calculated column?",
              ["A measure recalculates the ratio for whatever rows are selected", "Calculated columns cannot divide", "Measures are stored on the worksheet", "Calculated columns are slower to type"],
              "Averaging row-level percentages gives the wrong answer. A measure divides the totals for the current selection.",
            ),
          ],
        },
        {
          slug: "what-if-analysis",
          title: "What-if analysis: Goal Seek, data tables and scenarios",
          summary: "Answer questions like 'what price do we need?' and 'what if volume drops 10%?'.",
          minutes: 13,
          content: {
            objectives: [
              "Use Goal Seek to find the input that produces a target result",
              "Build a two-variable data table to see results across many inputs",
              "Explain the limits of these tools and when to use Solver",
            ],
            explanation: [
              "Goal Seek (Data > What-If Analysis > Goal Seek) changes one input cell until a formula cell reaches a target. For example: what unit price makes profit exactly 50,000? It works on one input and finds one answer.",
              "A data table shows a formula's result for many input values at once. A one-variable table varies one input down a column; a two-variable table varies one input down the rows and another across the columns, such as price against volume. Data tables recalculate with the workbook and can slow large files, so calculation can be set to Automatic except for Data Tables.",
              "Scenario Manager stores named sets of inputs, such as Base, Best and Worst case, and produces a summary. Solver, a free add-in, handles optimisation with several inputs and constraints, such as maximising profit within a budget.",
              "These tools are only as good as the model behind them. Keep inputs in clearly labelled cells, link every calculation to them, and state your assumptions next to the results.",
            ],
            steps: [
              { title: "Lay out the model", body: "Put inputs (price, volume, unit cost) in labelled cells and calculate profit from them." },
              { title: "Set up the grid", body: "Put the profit formula reference in the top-left corner, prices across the top row and volumes down the first column." },
              { title: "Create the table", body: "Select the grid, choose Data > What-If Analysis > Data Table, set the row input cell to price and the column input cell to volume." },
            ],
            keyTerms: [
              { term: "Goal Seek", definition: "Finds the value of one input that makes a formula reach a target." },
              { term: "Data table", definition: "A grid showing a formula's result for a range of one or two inputs." },
              { term: "Solver", definition: "An add-in for optimisation with multiple variable cells and constraints." },
            ],
            scenario: {
              title: "Pricing a new product",
              body: "A product manager asks what price is needed to break even at 8,000 units and how profit changes across prices of 40–60 and volumes of 6,000–10,000. The analyst uses Goal Seek for the break-even price and a two-variable data table for the grid, then highlights the cells where profit exceeds the target with conditional formatting.",
            },
            mistakes: [
              { mistake: "Hard-coding numbers inside the profit formula.", fix: "Reference input cells so Goal Seek and data tables can change them." },
              { mistake: "Treating Goal Seek's answer as exact when the model has rounding.", fix: "Check the result and round deliberately; Goal Seek stops when it is close enough." },
              { mistake: "Using Goal Seek for a problem with several inputs and limits.", fix: "Use Solver for optimisation with constraints." },
            ],
            interview: [
              { q: "How would you show a manager how profit changes with both price and volume?", a: "Build a clean input-driven model and a two-variable data table with prices across and volumes down, then add conditional formatting to highlight the profitable region. State the assumptions such as fixed costs and unit cost alongside it." },
            ],
            summary: ["Goal Seek finds one input for a target result.", "Data tables show results across ranges of one or two inputs.", "Use Solver for multi-input optimisation with constraints."],
          },
          quiz: [
            mc(
              "Which tool answers 'What unit price gives exactly 50,000 profit?'",
              ["Goal Seek", "Data table", "Remove Duplicates", "Flash Fill"],
              "Goal Seek finds one input value that makes a formula hit a target.",
              { type: "scenario" },
            ),
            mc(
              "You need to maximise profit by choosing quantities of three products within a production-hours limit. Which tool fits?",
              ["Solver", "Goal Seek", "A one-variable data table", "Scenario Manager"],
              "Optimisation with several variable cells and constraints is Solver's job.",
              { type: "business_case" },
            ),
            tf("A two-variable data table can vary price across columns and volume down rows at the same time.", true, "That is exactly what a two-variable data table does."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A monthly process involves combining 20 CSV files, trimming text and unpivoting months. What is the most reliable approach?",
          ["Build it once in Power Query and refresh each month", "Copy and paste each file and clean with formulas", "Ask each branch to send a cleaned file", "Use Goal Seek"],
          "Power Query records the steps once and re-runs them on refresh.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
