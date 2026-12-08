import { mc, tf, type CourseSeed } from "../seed-types";

export const excelCourses: CourseSeed[] = [
  {
    slug: "excel-intermediate",
    title: "Excel for Analysis",
    level: "intermediate",
    summary: "Lookups, conditional aggregation, PivotTables and dynamic arrays.",
    description: "Move from basic formulas to the functions analysts use daily: XLOOKUP, SUMIFS and COUNTIFS, PivotTables, and dynamic array functions such as FILTER, UNIQUE and SORT.",
    modules: [
      {
        slug: "lookups-and-conditions",
        title: "Lookups and conditional aggregation",
        summary: "Combine tables and summarise by conditions.",
        lessons: [
          {
            slug: "xlookup",
            title: "XLOOKUP for reliable lookups",
            summary: "Bring values from one table into another without the pitfalls of VLOOKUP.",
            minutes: 12,
            content: {
              objectives: ["Write an exact-match XLOOKUP", "Handle missing keys with the if_not_found argument", "Explain why XLOOKUP is safer than VLOOKUP"],
              explanation: [
                "XLOOKUP looks for a value in one range and returns the matching item from another range. Its basic form is XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found]).",
                "Unlike VLOOKUP, it matches exactly by default, the return column can be to the left of the lookup column, and inserting a column does not break it because it does not use a column index number.",
                "Use the fourth argument to show a clear message, such as \"Not found\", instead of a #N/A error when a key is missing. XLOOKUP is available in Microsoft 365 and Excel 2021 or later; older versions need INDEX/MATCH.",
              ],
              syntax: "=XLOOKUP(A2, Products[SKU], Products[Price], \"Not found\")",
              syntaxLanguage: "excel",
              keyTerms: [
                { term: "Lookup value", definition: "The key you are searching for, such as a product SKU." },
                { term: "Lookup array", definition: "The range searched for the key." },
                { term: "Return array", definition: "The range the matching value is taken from." },
              ],
              mistakes: [
                { mistake: "Lookup and return arrays of different sizes.", fix: "Make sure both ranges cover the same rows, ideally by using table columns." },
                { mistake: "Keys stored as text in one table and numbers in the other.", fix: "Convert both to the same type before matching." },
              ],
              summary: ["XLOOKUP matches exactly by default.", "Return columns can be anywhere.", "Use if_not_found for clear messages."],
            },
            quiz: [
              mc(
                "What does XLOOKUP return when the key is missing and the fourth argument is \"Not found\"?",
                ["The text Not found", "#N/A", "0", "The closest match"],
                "The if_not_found argument replaces the #N/A error with your chosen value.",
                { type: "code_interpretation", code: "=XLOOKUP(\"SKU-999\", Products[SKU], Products[Price], \"Not found\")", codeLanguage: "excel" },
              ),
              tf("XLOOKUP can return a value from a column to the left of the lookup column.", true, "It takes separate lookup and return arrays, so their positions do not matter."),
              mc(
                "A lookup returns #N/A for keys you can see in the other table. What is the most likely cause?",
                ["The keys are stored as text in one table and as numbers in the other", "XLOOKUP cannot match numbers", "The workbook needs to be saved", "The return array is too large"],
                "\"1001\" as text does not equal 1001 as a number. Convert both to the same type.",
                { type: "scenario" },
              ),
            ],
          },
          {
            slug: "sumifs-countifs",
            title: "SUMIFS, COUNTIFS and AVERAGEIFS",
            summary: "Aggregate only the rows that meet your conditions.",
            minutes: 11,
            content: {
              objectives: ["Write SUMIFS with multiple conditions", "Use comparison and date criteria", "Build a small summary table with conditional formulas"],
              explanation: [
                "SUMIFS adds the values in one range where other ranges meet every condition you list. The sum range comes first: SUMIFS(sum_range, criteria_range1, criteria1, criteria_range2, criteria2, ...).",
                "COUNTIFS counts rows meeting all conditions, and AVERAGEIFS averages them. Criteria can be exact values, comparisons in quotes such as \">=100\", or a comparison joined to a cell, such as \">=\"&F1.",
                "Conditional formulas are ideal for a fixed summary layout, such as a monthly report by region, where a PivotTable's layout would shift as data changes.",
              ],
              syntax: "=SUMIFS(Sales[Amount], Sales[Region], \"North\", Sales[Date], \">=\"&DATE(2026,1,1))",
              syntaxLanguage: "excel",
              mistakes: [
                { mistake: "Putting the sum range last, as in SUMIF.", fix: "In SUMIFS the sum range is the first argument." },
                { mistake: "Writing \">=F1\" inside quotes.", fix: "Join the operator to the cell: \">=\"&F1." },
              ],
              summary: ["SUMIFS: sum range first, then range/criteria pairs.", "All conditions must be true (AND logic).", "Join operators to cells with &."],
            },
            quiz: [
              mc(
                "Which formula sums Amount for the West region where Amount is at least 500?",
                [
                  "=SUMIFS(Sales[Amount], Sales[Region], \"West\", Sales[Amount], \">=500\")",
                  "=SUMIFS(Sales[Region], \"West\", Sales[Amount], \">=500\")",
                  "=SUMIF(Sales[Amount], \"West\", \">=500\")",
                  "=SUM(Sales[Amount], \"West\", \">=500\")",
                ],
                "SUMIFS takes the sum range first, then pairs of criteria range and criteria.",
                { type: "code_interpretation" },
              ),
              tf("COUNTIFS counts a row only when all of its conditions are met.", true, "Multiple criteria in the *IFS functions are combined with AND logic."),
              mc(
                "F1 contains 100. Which criteria correctly means \"greater than the value in F1\"?",
                ["\">\"&F1", "\">F1\"", "\">\"F1", "F1>"],
                "The operator is text and must be joined to the cell reference with &.",
              ),
            ],
          },
        ],
      },
      {
        slug: "summaries-and-arrays",
        title: "PivotTables and dynamic arrays",
        summary: "Summarise and reshape data quickly.",
        lessons: [
          {
            slug: "pivottables",
            title: "PivotTables for fast summaries",
            summary: "Group, aggregate and slice data without formulas.",
            minutes: 12,
            content: {
              objectives: ["Build a PivotTable with rows, columns, values and filters", "Change the aggregation and show values as percentages", "Refresh a PivotTable after the source data changes"],
              explanation: [
                "A PivotTable summarises a table by dragging fields into four areas: Rows and Columns define the groups, Values holds the measures being aggregated, and Filters limits which rows are included.",
                "Numeric fields default to Sum, but you can switch to Count, Average, Max or Min, and use Show Values As to display percentages of a total or of a row.",
                "PivotTables do not update automatically when the source data changes. Use Refresh, and base the PivotTable on an Excel table so new rows are included.",
              ],
              steps: [
                { title: "Prepare", body: "Format the data as a table with one header row and no blank rows." },
                { title: "Insert", body: "Insert → PivotTable, and choose a new worksheet." },
                { title: "Arrange", body: "Region to Rows, Month to Columns, Sales to Values." },
                { title: "Refine", body: "Change the aggregation, add a slicer and format numbers." },
              ],
              mistakes: [
                { mistake: "Forgetting to refresh after new data arrives.", fix: "Refresh, and build the pivot on an Excel table so new rows are included." },
                { mistake: "Values showing Count instead of Sum.", fix: "This usually means blanks or text in the column; clean it and set Sum." },
              ],
              summary: ["Rows, Columns, Values, Filters.", "Change aggregation and show values as percentages.", "Refresh after source changes."],
            },
            quiz: [
              mc(
                "You add 200 new rows to the source table. What must you do for the PivotTable to include them?",
                ["Refresh the PivotTable", "Nothing, it updates instantly", "Rebuild the workbook", "Sort the source data"],
                "PivotTables cache the source data and only update on refresh.",
              ),
              mc(
                "A Sales field in Values shows \"Count of Sales\" instead of a sum. What is the likely cause?",
                ["The column contains blanks or text values", "The PivotTable is too large", "Sales is in the Filters area", "Excel cannot sum PivotTable values"],
                "Excel defaults to Count when a column is not purely numeric.",
                { type: "scenario" },
              ),
              tf("Slicers give users a visual way to filter a PivotTable.", true, "Slicers are clickable filter buttons that can control one or more PivotTables."),
            ],
          },
          {
            slug: "dynamic-arrays",
            title: "FILTER, UNIQUE and SORT",
            summary: "Formulas that return whole ranges and update automatically.",
            minutes: 11,
            content: {
              objectives: ["Use FILTER to extract matching rows", "Build a distinct list with UNIQUE", "Combine dynamic array functions"],
              explanation: [
                "Dynamic array functions, available in Microsoft 365 and Excel 2021 or later, return several values that spill into neighbouring cells. You write the formula once, in one cell.",
                "FILTER(array, include, [if_empty]) returns the rows where the include condition is TRUE. UNIQUE returns distinct values. SORT orders a range. They combine naturally: =SORT(UNIQUE(Sales[Region])) gives a sorted list of regions.",
                "If something blocks the spill range, Excel shows a #SPILL! error. Clear the cells in the way.",
              ],
              syntax: "=FILTER(Sales, Sales[Region]=\"North\", \"No rows\")\n=SORT(UNIQUE(Sales[Product]))",
              syntaxLanguage: "excel",
              mistakes: [{ mistake: "Typing values in cells where a formula needs to spill.", fix: "Leave the spill range empty, or move the formula." }],
              summary: ["Dynamic arrays spill into neighbouring cells.", "FILTER, UNIQUE and SORT combine well.", "#SPILL! means the output range is blocked."],
            },
            quiz: [
              mc(
                "What does =SORT(UNIQUE(A2:A10)) return?",
                ["The distinct values from A2:A10 in ascending order", "The count of unique values", "A2:A10 sorted, including duplicates", "Only the first value"],
                "UNIQUE removes duplicates and SORT orders the result.",
                { type: "output_prediction" },
              ),
              mc("A FILTER formula shows #SPILL!. What is the most likely cause?", ["Cells in the output range are not empty", "No rows match", "The source is not sorted", "FILTER only returns one value"], "The result cannot spill over existing content."),
              tf("FILTER's optional third argument sets what to show when no rows match.", true, "Without it, an empty result returns a #CALC! error."),
            ],
          },
        ],
      },
    ],
  },
];
