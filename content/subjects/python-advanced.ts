import { mc, ms, tf, type CourseSeed } from "../seed-types";

/** Advanced pandas: group-wise logic, reshaping, time series, readable pipelines, performance and data quality. */
export const pythonAdvanced: CourseSeed = {
  slug: "python-advanced",
  title: "Advanced pandas for Analysts",
  level: "advanced",
  summary: "Group-wise transforms, reshaping, time series, method chaining, vectorisation and data-quality checks.",
  description:
    "Write pandas code that a colleague can read, rerun and trust. You will compare each row with its group, reshape data between long and wide formats, analyse daily and monthly trends, build readable cleaning pipelines, replace slow loops with vectorised operations and add checks that catch bad data before it reaches a report. Examples work in pandas 2.x and 3.x; differences are noted.",
  modules: [
    {
      slug: "advanced-wrangling",
      title: "Advanced wrangling",
      summary: "Group-wise calculations, reshaping and time series.",
      lessons: [
        {
          slug: "groupby-transform-filter",
          title: "transform, filter and group-wise logic",
          summary: "Compare every row with its group without losing detail.",
          minutes: 15,
          content: {
            objectives: [
              "Use groupby().transform to add group totals and ranks to every row",
              "Keep or drop whole groups with groupby().filter",
              "Choose between agg, transform, filter and apply",
            ],
            explanation: [
              "agg reduces each group to one row: one total per region. Often you need the opposite: keep every order but add its region's total next to it, so you can compute each order's share of the region. That is what transform does. It returns a result with the same length and index as the original DataFrame, so you can assign it straight to a new column.",
              "filter keeps or drops whole groups based on a condition that returns True or False for each group. For example, df.groupby(\"customer_id\").filter(lambda g: len(g) >= 3) keeps only the orders of customers who ordered at least three times. The result has the original rows, not one row per group.",
              "Group-wise ranking and running totals are also transform-style operations: groupby(\"region\")[\"sales\"].rank(ascending=False) ranks orders inside each region, and groupby(\"customer_id\")[\"amount\"].cumsum() gives each customer's running spend.",
              "apply is the most flexible option, because it accepts any function of a group, but it is also the slowest and its output shape can be surprising. Reach for agg, transform or filter first and use apply only when none of them fits.",
            ],
            syntax:
              'df["region_total"] = df.groupby("region")["sales"].transform("sum")\ndf["share_of_region"] = df["sales"] / df["region_total"]\n\nrepeat = df.groupby("customer_id").filter(lambda g: len(g) >= 3)\n\ndf["rank_in_region"] = df.groupby("region")["sales"].rank(ascending=False, method="dense")',
            syntaxLanguage: "python",
            keyTerms: [
              { term: "transform", definition: "A groupby method that returns one value per original row, aligned to the original index." },
              { term: "filter (groupby)", definition: "Keeps all rows of groups for which a function returns True, and drops the rest." },
              { term: "Split-apply-combine", definition: "The pattern behind groupby: split rows into groups, apply a calculation, combine the results." },
            ],
            examples: [
              {
                title: "Flag orders far above the customer's normal spend",
                code: 'avg = df.groupby("customer_id")["amount"].transform("mean")\ndf["unusual"] = df["amount"] > 3 * avg',
                language: "python",
                note: "Each order is compared with that customer's own average, not the overall average, so a large business customer is not flagged for normal behaviour.",
              },
              {
                title: "agg versus transform",
                code: 'df.groupby("region")["sales"].agg("sum")        # one row per region\ndf.groupby("region")["sales"].transform("sum")  # one row per order',
                language: "python",
                note: "Same calculation, different shape. Pick the shape the next step needs.",
              },
            ],
            scenario: {
              title: "Product mix by store",
              body: "A retail analyst is asked which products make up an unusually large share of a store's sales. With transform they add each store's total to every product row, divide to get the share, then compare each product's share with its median share across stores. Stores with fewer than 30 days of trading are removed first with filter, so new stores do not distort the comparison.",
            },
            mistakes: [
              { mistake: "Using agg and then merging the result back to the detail rows.", fix: "Use transform, which returns a column already aligned to the original rows." },
              { mistake: "Writing a filter function that returns a Series instead of a single True or False.", fix: "Reduce it to one boolean per group, for example len(g) >= 3 or g[\"amount\"].sum() > 1000." },
              { mistake: "Defaulting to apply for everything.", fix: "Use the built-in aggregations through agg or transform; they are faster and their output shape is predictable." },
            ],
            practice: [
              {
                title: "Share of category",
                prompt: "A DataFrame sales has columns category, product and revenue. Add a column pct_of_category with each product's revenue as a percentage of its category's revenue.",
                difficulty: "Medium",
                hint: "Group by category and transform the revenue sum.",
                solution: 'sales["pct_of_category"] = (\n    sales["revenue"] / sales.groupby("category")["revenue"].transform("sum") * 100\n)',
                explanation: "transform keeps one value per product row, so the division lines up row by row.",
              },
              {
                title: "Keep active customers",
                prompt: "From orders (customer_id, order_date, amount), keep only customers whose total amount is at least 500.",
                difficulty: "Easy",
                solution: 'active = orders.groupby("customer_id").filter(lambda g: g["amount"].sum() >= 500)',
                explanation: "filter returns all original rows for qualifying customers.",
              },
            ],
            interview: [
              {
                q: "What is the difference between groupby().agg and groupby().transform?",
                a: "agg reduces each group to one row, so the result has one row per group. transform returns a value for every original row, aligned to the original index, which is what you need to compare a row with its group, such as a share of total or a deviation from the group mean.",
              },
            ],
            summary: [
              "agg gives one row per group; transform gives one value per original row.",
              "filter keeps or drops whole groups.",
              "Use apply only when the built-in methods cannot express the logic.",
            ],
          },
          quiz: [
            mc(
              "df has 4 rows: region A with sales 10 and 30, region B with sales 20 and 20. How many rows does the result have?",
              ["4", "2", "1", "8"],
              "transform returns one value per original row, so the result has 4 rows: 40, 40, 40, 40.",
              { type: "output_prediction", code: 'df.groupby("region")["sales"].transform("sum")', codeLanguage: "python" },
            ),
            mc(
              "Using the same data, what is the share of the first row (region A, sales 10)?",
              ["0.25", "0.5", "0.125", "0.1"],
              "Region A's total is 40, and 10 / 40 = 0.25.",
              { type: "output_prediction", code: 'df["sales"] / df.groupby("region")["sales"].transform("sum")', codeLanguage: "python" },
            ),
            mc(
              "What does this code return?",
              [
                "Every order from customers with at least 3 orders",
                "One row per customer with at least 3 orders",
                "The first 3 orders of each customer",
                "The number of customers with at least 3 orders",
              ],
              "groupby().filter keeps or drops whole groups and returns the original rows.",
              { type: "code_interpretation", code: 'orders.groupby("customer_id").filter(lambda g: len(g) >= 3)', codeLanguage: "python" },
            ),
            mc(
              "You need each employee's salary compared with their department's average salary, keeping one row per employee. Which method fits best?",
              ["groupby().transform(\"mean\")", "groupby().agg(\"mean\")", "groupby().filter", "pivot_table"],
              "transform returns the department average on every employee row, ready for comparison.",
              { type: "business_case" },
            ),
          ],
        },
        {
          slug: "reshape-pivot-melt",
          title: "Reshaping: pivot_table, melt and stack",
          summary: "Move data between long and wide formats for analysis and reporting.",
          minutes: 15,
          content: {
            objectives: [
              "Explain long (tidy) and wide data formats and when to use each",
              "Build summary tables with pivot_table, including fill values and totals",
              "Turn wide spreadsheets into long data with melt",
            ],
            explanation: [
              "Long data has one row per observation: one row per store, month and sales value. Wide data spreads one variable across columns: one row per store with a column for each month. Long data is easier to filter, group and plot. Wide data is easier for people to read in a report.",
              "pivot_table turns long data into wide data while aggregating. You choose index (rows), columns, values and aggfunc. The default aggfunc is \"mean\", which surprises many analysts who expect a sum, so set it explicitly. fill_value=0 replaces missing combinations, and margins=True adds an All row and column with totals.",
              "pivot also reshapes but does not aggregate, so it raises an error if any index and column pair appears more than once. Use pivot when each pair is unique and pivot_table when you need to aggregate.",
              "melt does the opposite: it turns wide columns into rows. id_vars are the columns to keep as identifiers, value_vars are the columns to unpivot, and var_name and value_name name the two new columns. This is the usual first step with spreadsheets that have a column per month.",
              "stack and unstack move a level between the row index and the columns. They are handy after a multi-key groupby: df.groupby([\"region\", \"month\"])[\"sales\"].sum().unstack() gives a region by month table.",
            ],
            syntax:
              'wide = df.pivot_table(\n    index="region", columns="month", values="sales",\n    aggfunc="sum", fill_value=0, margins=True,\n)\n\nlong = wide_sheet.melt(\n    id_vars=["store"], var_name="month", value_name="sales",\n)',
            syntaxLanguage: "python",
            keyTerms: [
              { term: "Long (tidy) format", definition: "Each row is one observation and each column is one variable." },
              { term: "Wide format", definition: "Values of one variable are spread across several columns, such as one column per month." },
              { term: "pivot_table", definition: "Reshapes long data to wide and aggregates duplicate combinations with aggfunc." },
              { term: "melt", definition: "Unpivots wide columns into two columns: a variable name and its value." },
            ],
            examples: [
              {
                title: "Budget spreadsheet to analysis-ready data",
                code: 'budget = pd.read_excel("budget.xlsx")   # columns: dept, Jan, Feb, Mar, ...\nlong = budget.melt(id_vars="dept", var_name="month", value_name="budget")\nlong.groupby("dept")["budget"].sum()',
                language: "python",
                note: "Once the data is long, any groupby or join on month works without listing twelve columns.",
              },
            ],
            scenario: {
              title: "Budget versus actuals",
              body: "Finance sends the budget as a wide sheet with a column per month, while actual spend comes from the ledger as long data. The analyst melts the budget, merges it with actuals on department and month, computes the variance, and finally uses pivot_table to present a department by month variance table for the monthly review.",
            },
            mistakes: [
              { mistake: "Forgetting that pivot_table averages by default.", fix: "Always pass aggfunc, for example aggfunc=\"sum\"." },
              { mistake: "Using pivot on data with duplicate index and column pairs.", fix: "Use pivot_table with an aggfunc, or remove the duplicates first if they are errors." },
              { mistake: "Doing analysis on wide data and listing every month column by hand.", fix: "melt to long format first, analyse, then pivot back only for presentation." },
            ],
            practice: [
              {
                title: "Monthly sales matrix",
                prompt: "orders has columns order_date (datetime), category and revenue. Build a table with categories as rows, months (YYYY-MM) as columns and total revenue as values, with 0 for missing combinations.",
                difficulty: "Medium",
                hint: "Create a month column with dt.to_period(\"M\") first.",
                solution: 'orders["month"] = orders["order_date"].dt.to_period("M")\nmatrix = orders.pivot_table(\n    index="category", columns="month", values="revenue",\n    aggfunc="sum", fill_value=0,\n)',
                explanation: "pivot_table aggregates every category and month combination, and fill_value covers months with no sales.",
              },
            ],
            interview: [
              {
                q: "When would you use melt?",
                a: "When data arrives wide, such as a column per month or per question in a survey, and I need it long to group, filter, join or plot. melt keeps the identifier columns and turns the other columns into a name column and a value column.",
              },
            ],
            summary: [
              "Analyse in long format; present in wide format.",
              "pivot_table aggregates, defaults to the mean, and supports fill_value and margins.",
              "melt unpivots columns into rows; stack and unstack move index levels.",
            ],
          },
          quiz: [
            mc(
              "What is the default aggfunc of DataFrame.pivot_table?",
              ["mean", "sum", "count", "first"],
              "pivot_table averages values unless you set aggfunc.",
            ),
            mc(
              "A sheet has columns store, Jan, Feb, Mar and 10 rows. After this code, how many rows does long have?",
              ["30", "10", "3", "13"],
              "Each of the 10 stores gets one row per month column: 10 × 3 = 30.",
              { type: "output_prediction", code: 'long = sheet.melt(id_vars="store", var_name="month", value_name="sales")', codeLanguage: "python" },
            ),
            tf(
              "DataFrame.pivot raises an error if the same index and column combination appears more than once.",
              true,
              "pivot does not aggregate, so duplicates are ambiguous. pivot_table aggregates them instead.",
            ),
            ms(
              "Which statements about long and wide data are true?",
              [
                ["Long data is usually easier to group, filter and plot", true],
                ["Wide data is often easier for people to read in a report", true],
                ["melt converts long data into wide data", false],
                ["pivot_table can convert long data into wide data", true],
              ],
              "melt goes from wide to long; pivot_table goes from long to wide.",
            ),
          ],
        },
        {
          slug: "time-series-analysis",
          title: "Time series with pandas",
          summary: "Resample, roll and compare periods to find real trends.",
          minutes: 17,
          content: {
            objectives: [
              "Parse dates reliably and use the dt accessor",
              "Aggregate to weeks or months with resample",
              "Smooth noise with rolling windows and compare periods with shift and pct_change",
            ],
            explanation: [
              "Start by converting text to real datetimes with pd.to_datetime. errors=\"coerce\" turns unparseable values into NaT (missing) instead of failing, so you can count and inspect them. Pass format= when you know the layout, for example format=\"%d/%m/%Y\", so that 03/04/2025 is not read as March 4th when you meant April 3rd.",
              "The dt accessor exposes parts of a date: dt.year, dt.month, dt.day_name(), and dt.to_period(\"M\") for a calendar month label.",
              "resample groups by time periods. It needs a DatetimeIndex, or the on= argument naming a datetime column. df.resample(\"W\", on=\"order_date\")[\"revenue\"].sum() gives weekly revenue (weeks ending Sunday by default), and \"MS\" groups by calendar month labelled with the month's first day. Unlike groupby on a month column, resample includes empty periods, which shows gaps in the data instead of hiding them.",
              "rolling computes statistics over a moving window. rolling(7).mean() on daily data is a 7-day moving average; the first 6 values are NaN because the window is not yet full, unless you set min_periods. On a DatetimeIndex you can use a time-based window such as rolling(\"7D\"), which handles missing days correctly.",
              "shift moves values down by a number of rows, so s - s.shift(1) is the change from the previous period, and pct_change() is the percentage change. For year-over-year comparison on monthly data use pct_change(12), which compares each month with the same month last year and removes seasonality from the comparison.",
            ],
            syntax:
              'df["order_date"] = pd.to_datetime(df["order_date"], format="%Y-%m-%d", errors="coerce")\n\ndaily = df.set_index("order_date")["revenue"].resample("D").sum()\nma7 = daily.rolling(7).mean()\n\nmonthly = daily.resample("MS").sum()\nyoy = monthly.pct_change(12)',
            syntaxLanguage: "python",
            keyTerms: [
              { term: "DatetimeIndex", definition: "An index of timestamps that enables resampling, time-based slicing and time-based rolling windows." },
              { term: "resample", definition: "Groups time series data into regular periods such as days, weeks or months." },
              { term: "Rolling window", definition: "A moving window of fixed size used to compute statistics such as a moving average." },
              { term: "NaT", definition: "Not a Time: pandas' missing value for datetimes." },
            ],
            examples: [
              {
                title: "Daily revenue with a 7-day average",
                code: 'daily = orders.set_index("order_date")["revenue"].resample("D").sum()\ntrend = pd.DataFrame({"revenue": daily, "ma7": daily.rolling(7).mean()})',
                language: "python",
                note: "Days with no orders appear as 0 after resample(\"D\").sum(), so the moving average reflects quiet days too.",
              },
              {
                title: "Month-over-month and year-over-year growth",
                code: 'monthly = daily.resample("MS").sum()\nsummary = pd.DataFrame({\n    "revenue": monthly,\n    "mom": monthly.pct_change(),\n    "yoy": monthly.pct_change(12),\n})',
                language: "python",
                note: "Year-over-year growth is undefined for the first 12 months, which show NaN.",
              },
            ],
            scenario: {
              title: "Was the campaign a success?",
              body: "Marketing claims December sales rose 40% after a campaign. The analyst resamples to months and computes year-over-year growth, finding December normally rises 35% because of the holidays. The campaign's likely effect is closer to 5 percentage points, which is the number that goes in the report, together with the caveat that other factors also changed.",
            },
            mistakes: [
              { mistake: "Comparing December with November and calling the jump growth.", fix: "For seasonal businesses compare with the same period last year using pct_change(12) on monthly data." },
              { mistake: "Parsing day-first dates without a format.", fix: "Pass format= (or dayfirst=True) and check a few parsed values." },
              { mistake: "Grouping by month and missing months with no sales.", fix: "Use resample, which creates every period, so gaps are visible." },
            ],
            practice: [
              {
                title: "Weekly active customers",
                prompt: "events has columns event_time (datetime) and customer_id. Count distinct customers per week.",
                difficulty: "Medium",
                hint: "resample with on=, then select the column and use nunique.",
                solution: 'weekly_active = events.resample("W", on="event_time")["customer_id"].nunique()',
                explanation: "resample groups by week ending Sunday; nunique counts each customer once per week.",
              },
              {
                title: "28-day moving average",
                prompt: "daily is a Series of daily sign-ups with a DatetimeIndex and some missing days. Compute a 28-day moving average that treats missing days correctly.",
                difficulty: "Hard",
                hint: "Use a time-based window, or fill the missing days first.",
                solution: 'ma28 = daily.asfreq("D", fill_value=0).rolling(28).mean()',
                explanation: "asfreq inserts the missing days as 0 so each window really covers 28 calendar days. rolling(\"28D\") on the unfilled series is an alternative when missing days should be skipped rather than counted as zero.",
              },
            ],
            interview: [
              {
                q: "How would you check whether a sales increase is real or seasonal?",
                a: "Aggregate to a consistent period, then compare with the same period in previous years, for example year-over-year growth on monthly data. I would also look at a moving average to separate trend from noise and check whether other factors, such as price changes or new stores, changed at the same time.",
              },
            ],
            summary: [
              "Parse dates explicitly and inspect NaT values.",
              "resample aggregates by period and shows empty periods.",
              "rolling smooths noise; shift and pct_change compare periods, and pct_change(12) gives year-over-year on monthly data.",
            ],
          },
          quiz: [
            mc(
              "daily has 30 daily values. How many NaN values does ma7 have at the start?",
              ["6", "7", "0", "1"],
              "A 7-row window needs 7 values, so the first 6 results are NaN unless min_periods is set.",
              { type: "output_prediction", code: "ma7 = daily.rolling(7).mean()", codeLanguage: "python" },
            ),
            mc(
              "monthly is a Series of monthly revenue. What does monthly.pct_change(12) measure?",
              [
                "Year-over-year growth for each month",
                "Growth over the last 12 days",
                "The average change over 12 months",
                "Month-over-month growth multiplied by 12",
              ],
              "It compares each month with the value 12 rows (12 months) earlier.",
              { type: "code_interpretation" },
            ),
            mc(
              "What does pd.to_datetime(s, errors=\"coerce\") do with a value such as \"not a date\"?",
              ["Turns it into NaT", "Raises an error", "Keeps it as text", "Replaces it with today's date"],
              "errors=\"coerce\" converts unparseable values to NaT so they can be found and handled.",
            ),
            tf(
              "resample includes periods with no data, while grouping by a month column only shows months that appear in the data.",
              true,
              "resample builds a regular range of periods, which makes gaps visible.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "You need each store's daily sales next to the store's average daily sales, and a 7-day moving average per store. Which combination fits?",
          [
            "groupby(\"store\").transform(\"mean\") and groupby(\"store\")[\"sales\"].rolling(7).mean()",
            "pivot_table and melt",
            "groupby(\"store\").agg(\"mean\") and pct_change",
            "filter and stack",
          ],
          "transform keeps one value per row, and a grouped rolling window computes the moving average inside each store.",
          { type: "business_case" },
        ),
        mc(
          "A survey export has one row per respondent and a column for each of 20 questions. You need average score per question. What is the cleanest first step?",
          ["melt the question columns into rows", "pivot the data wider", "resample by question", "transpose with df.T"],
          "Once melted, a single groupby on the question column gives every average.",
          { type: "scenario" },
        ),
      ],
    },
    {
      slug: "reliable-analysis-code",
      title: "Reliable analysis code",
      summary: "Readable pipelines, fast vectorised code and data-quality checks.",
      lessons: [
        {
          slug: "method-chaining",
          title: "Method chaining with assign, query and pipe",
          summary: "Write cleaning steps as a readable pipeline instead of scattered edits.",
          minutes: 14,
          content: {
            objectives: [
              "Build a cleaning pipeline with method chaining",
              "Create columns with assign and filter rows with query",
              "Package reusable steps as functions and call them with pipe",
            ],
            explanation: [
              "Analysis scripts often modify a DataFrame line by line: rename here, filter there, add a column later. It works, but it is hard to see what the final data looks like and easy to run cells in the wrong order in a notebook. Method chaining writes the steps as one expression, top to bottom, wrapped in parentheses.",
              "assign adds or replaces columns and returns a new DataFrame. Passing a lambda, as in assign(margin=lambda d: d[\"revenue\"] - d[\"cost\"]), makes the calculation use the DataFrame as it is at that point in the chain, including columns created in earlier steps.",
              "query filters rows with a readable expression: query(\"revenue > 1000 and region == 'North'\"). Refer to a Python variable with @, for example query(\"revenue > @threshold\"). Column names with spaces need backticks inside query.",
              "pipe passes the DataFrame to a function: .pipe(remove_test_orders) or .pipe(add_fiscal_year, start_month=4). Each function takes a DataFrame and returns a DataFrame, which makes the steps reusable across projects and easy to unit test.",
              "Avoid chained assignment such as df[df[\"x\"] > 0][\"y\"] = 1. It assigns to a temporary copy: in pandas 3, with Copy-on-Write, df never changes, and in pandas 2 it may or may not change and pandas warns about it. Use df.loc[df[\"x\"] > 0, \"y\"] = 1 or assign instead.",
            ],
            syntax:
              'clean = (\n    raw\n    .rename(columns=str.lower)\n    .drop_duplicates(subset="order_id")\n    .query("status != \'test\'")\n    .assign(\n        order_date=lambda d: pd.to_datetime(d["order_date"]),\n        margin=lambda d: d["revenue"] - d["cost"],\n    )\n    .pipe(add_fiscal_year, start_month=4)\n)',
            syntaxLanguage: "python",
            keyTerms: [
              { term: "Method chaining", definition: "Calling one method after another on the result of the previous call, forming a single readable pipeline." },
              { term: "assign", definition: "Returns a new DataFrame with added or replaced columns." },
              { term: "query", definition: "Filters rows using a string expression over column names." },
              { term: "pipe", definition: "Calls a function with the DataFrame as its first argument, allowing custom steps in a chain." },
            ],
            examples: [
              {
                title: "A reusable step",
                code: 'def add_fiscal_year(df, start_month=4):\n    d = df["order_date"]\n    return df.assign(fiscal_year=d.dt.year + (d.dt.month >= start_month).astype(int))',
                language: "python",
                note: "With a fiscal year starting in April, an order in May 2025 falls in fiscal year 2026 and an order in February 2025 in fiscal year 2025. Adjust the rule to your company's naming convention.",
              },
            ],
            scenario: {
              title: "A monthly report that reruns cleanly",
              body: "An analyst inherits a notebook where the monthly KPI numbers change depending on which cells were run. They rewrite the cleaning as one chain of named steps, put the reusable ones in a module and add a short test for each. Next month, a new team member reruns the report from top to bottom and gets the same numbers.",
            },
            mistakes: [
              { mistake: "Using a plain expression in assign that refers to a column created earlier in the same chain.", fix: "Use a lambda, such as lambda d: d[\"margin\"] / d[\"revenue\"], so it sees the current DataFrame." },
              { mistake: "Building chains of 40 steps that nobody can debug.", fix: "Group related steps into named functions and call them with pipe." },
              { mistake: "Chained assignment like df[mask][\"col\"] = value.", fix: "Use df.loc[mask, \"col\"] = value." },
            ],
            practice: [
              {
                title: "Rewrite as a chain",
                prompt: "Rewrite as one chain: df = df[df[\"country\"] == \"UK\"]; df[\"net\"] = df[\"gross\"] * 0.8; df = df.sort_values(\"net\", ascending=False).",
                difficulty: "Easy",
                solution: 'df = (\n    df\n    .query("country == \'UK\'")\n    .assign(net=lambda d: d["gross"] * 0.8)\n    .sort_values("net", ascending=False)\n)',
                explanation: "The steps read in order and no intermediate variable can be modified by mistake.",
              },
            ],
            interview: [
              {
                q: "How do you keep a pandas cleaning script maintainable?",
                a: "I write the steps as a method chain or a sequence of small functions that each take and return a DataFrame, use assign and query for readable transformations, avoid chained assignment, and add checks for row counts and key uniqueness at the important steps.",
              },
            ],
            summary: [
              "Chains read top to bottom and avoid hidden state.",
              "assign with lambdas sees columns created earlier in the chain.",
              "pipe turns reusable functions into chain steps.",
            ],
          },
          quiz: [
            mc(
              "What is in result after this chain, if df has revenue 100 and cost 60 in one row?",
              ["margin 40 and margin_pct 0.4", "margin 40 and an error for margin_pct", "margin_pct 0.6", "Only the original columns"],
              "The lambda in margin_pct sees margin, which was created earlier in the same assign call: 40 / 100 = 0.4.",
              {
                type: "output_prediction",
                code: 'result = df.assign(\n    margin=lambda d: d["revenue"] - d["cost"],\n    margin_pct=lambda d: d["margin"] / d["revenue"],\n)',
                codeLanguage: "python",
              },
            ),
            mc(
              "How do you refer to a Python variable named threshold inside DataFrame.query?",
              ["@threshold", "{threshold}", "$threshold", "threshold()"],
              "query uses @ to refer to variables in the surrounding scope.",
            ),
            tf(
              "df[df[\"x\"] > 0][\"y\"] = 1 is a reliable way to update column y for rows where x is positive.",
              false,
              "This is chained assignment and may modify a temporary copy. Use df.loc[df[\"x\"] > 0, \"y\"] = 1.",
            ),
          ],
        },
        {
          slug: "vectorisation-performance",
          title: "Vectorisation and performance",
          summary: "Replace slow loops with column operations and reduce memory use.",
          minutes: 15,
          content: {
            objectives: [
              "Explain why vectorised operations are faster than row loops",
              "Replace if/else loops with np.where, np.select and pd.cut",
              "Reduce memory with appropriate dtypes such as category",
            ],
            explanation: [
              "A vectorised operation works on a whole column at once, using optimised compiled code, instead of running Python code for each row. df[\"revenue\"] * 1.2 is vectorised. A for loop with iterrows, or df.apply(func, axis=1), runs Python for every row and is often tens or hundreds of times slower on large data.",
              "For two-way conditions use np.where(condition, value_if_true, value_if_false). For several conditions use np.select(conditions, choices, default=...), which checks conditions in order and takes the first that is true, like a CASE WHEN in SQL. For numeric bands use pd.cut with explicit bins, or pd.qcut for equal-sized groups such as quartiles.",
              "String and date operations are vectorised through accessors: s.str.lower(), s.str.contains(\"refund\"), s.dt.month. Use them instead of applying Python functions row by row.",
              "Memory matters once data reaches millions of rows. df.memory_usage(deep=True) shows the real usage, including text. Converting a low-cardinality text column, such as region or status, to the category dtype stores each distinct value once, which often cuts its memory use dramatically. Reading only the columns you need with usecols in read_csv helps too.",
              "Measure before optimising. In a notebook, %timeit compares two versions of a line. Clear, correct code that runs in two seconds rarely needs tuning.",
            ],
            syntax:
              'import numpy as np\n\ndf["size"] = np.where(df["amount"] >= 1000, "large", "small")\n\ndf["tier"] = np.select(\n    [df["spend"] >= 5000, df["spend"] >= 1000],\n    ["Gold", "Silver"],\n    default="Bronze",\n)\n\ndf["age_band"] = pd.cut(df["age"], bins=[0, 24, 34, 49, 120], labels=["<25", "25-34", "35-49", "50+"])\n\ndf["region"] = df["region"].astype("category")',
            syntaxLanguage: "python",
            keyTerms: [
              { term: "Vectorisation", definition: "Applying an operation to a whole array or column at once instead of looping over elements in Python." },
              { term: "np.select", definition: "Chooses values from a list of conditions, taking the first true condition for each row." },
              { term: "category dtype", definition: "A pandas type that stores repeated text values once and refers to them by code, saving memory." },
            ],
            examples: [
              {
                title: "Loop versus vectorised",
                code: '# Slow: Python runs once per row\ndf["net"] = df.apply(lambda r: r["gross"] - r["discount"], axis=1)\n\n# Fast: one column operation\ndf["net"] = df["gross"] - df["discount"]',
                language: "python",
                note: "Both give the same result. On a million rows the second is typically many times faster.",
              },
            ],
            scenario: {
              title: "A report that took 20 minutes",
              body: "A customer segmentation script loops over 3 million rows with iterrows to assign tiers. The analyst replaces the loop with np.select, converts the region and channel columns to category and reads only the 8 columns needed. The script now runs in under a minute and fits comfortably in a laptop's memory.",
            },
            mistakes: [
              { mistake: "Using iterrows or apply(axis=1) for arithmetic or simple conditions.", fix: "Use column arithmetic, np.where, np.select or pd.cut." },
              { mistake: "Ordering np.select conditions from loosest to strictest.", fix: "np.select takes the first true condition, so put the strictest (for example spend >= 5000) first." },
              { mistake: "Converting a unique ID column to category.", fix: "category helps when values repeat a lot; for unique values it can use more memory." },
            ],
            practice: [
              {
                title: "Shipping band",
                prompt: "orders has a weight_kg column. Add shipping_band: \"Light\" under 2 kg, \"Standard\" from 2 kg up to but not including 20 kg, \"Heavy\" for 20 kg and above. Do not use a loop.",
                difficulty: "Medium",
                hint: "Use np.select with the strictest condition first, or pd.cut with right=False.",
                solution: 'orders["shipping_band"] = np.select(\n    [orders["weight_kg"] >= 20, orders["weight_kg"] >= 2],\n    ["Heavy", "Standard"],\n    default="Light",\n)',
                explanation: "Rows of 20 kg or more match the first condition; rows from 2 to under 20 match the second; the rest fall to the default.",
              },
            ],
            interview: [
              {
                q: "Your pandas script is slow on a large file. What do you check first?",
                a: "I look for row-wise loops, iterrows or apply with axis=1 and replace them with vectorised operations. Then I check memory: read only needed columns, use appropriate dtypes such as category for repeated text, and measure with %timeit and memory_usage to confirm each change helps.",
              },
            ],
            summary: [
              "Vectorised column operations beat row loops.",
              "np.where for two outcomes, np.select for several, pd.cut for numeric bands.",
              "category dtype saves memory on repeated text; measure before optimising.",
            ],
          },
          quiz: [
            mc(
              "A customer has spend 6000. Which tier does this code assign?",
              ["Gold", "Silver", "Bronze", "Both Gold and Silver"],
              "np.select takes the first true condition. 6000 >= 5000 is true, so the result is Gold.",
              {
                type: "output_prediction",
                code: 'np.select(\n    [df["spend"] >= 5000, df["spend"] >= 1000],\n    ["Gold", "Silver"],\n    default="Bronze",\n)',
                codeLanguage: "python",
              },
            ),
            mc(
              "If the conditions above were written in the opposite order ([spend >= 1000, spend >= 5000]), what would a 6000 customer get?",
              ["Silver", "Gold", "Bronze", "An error"],
              "The first true condition wins, and spend >= 1000 is checked first.",
              { type: "code_interpretation" },
            ),
            mc(
              "Which column is the best candidate for the category dtype?",
              ["status with values such as Paid, Pending and Refunded", "order_id", "customer email", "free-text comments"],
              "category saves memory when a few distinct values repeat many times.",
            ),
            tf(
              "df.apply(func, axis=1) runs a Python function once per row and is usually much slower than a vectorised column operation.",
              true,
              "Row-wise apply is a convenience, not an optimisation.",
            ),
          ],
        },
        {
          slug: "data-quality-checks",
          title: "Data quality checks and safe merges",
          summary: "Catch duplicates, broken joins and impossible values before they reach a report.",
          minutes: 16,
          content: {
            objectives: [
              "Profile a dataset for missing values, duplicates and out-of-range values",
              "Use merge validate= and indicator=True to detect broken joins",
              "Add assertions that stop a pipeline when data breaks its assumptions",
            ],
            explanation: [
              "Most wrong analyses are not caused by wrong formulas but by wrong assumptions about the data: an ID that is not unique, a join that silently duplicates rows, or a negative quantity nobody expected. Checking these assumptions explicitly is part of the analysis, not an optional extra.",
              "A quick profile covers: df.shape, df.dtypes, df.isna().sum() for missing values, df.duplicated(subset=[\"order_id\"]).sum() for duplicate keys, and df.describe() for minimums and maximums that reveal impossible values such as negative prices or dates in the future.",
              "merge can check join cardinality for you. validate=\"many_to_one\" asserts that the key is unique in the right DataFrame, for example orders joined to a customer table, and raises a MergeError if a customer appears twice. The other options are \"one_to_one\", \"one_to_many\" and \"many_to_many\".",
              "indicator=True adds a _merge column with the values left_only, right_only or both. After a left join, counting left_only rows tells you how many orders had no matching customer, which is often a data problem worth reporting.",
              "assert statements turn assumptions into checks that fail loudly: assert df[\"order_id\"].is_unique, assert (df[\"quantity\"] > 0).all(), assert len(merged) == len(orders). A failed check stops the script before a wrong number is published. For larger projects, libraries such as pandera or Great Expectations formalise these checks, but plain assertions are a good start.",
            ],
            syntax:
              'merged = orders.merge(\n    customers, on="customer_id", how="left",\n    validate="many_to_one", indicator=True,\n)\nunmatched = (merged["_merge"] == "left_only").sum()\n\nassert len(merged) == len(orders), "join changed the number of orders"\nassert merged["order_id"].is_unique\nassert (merged["quantity"] > 0).all()',
            syntaxLanguage: "python",
            keyTerms: [
              { term: "Join cardinality", definition: "How many rows on each side can match: one-to-one, one-to-many, many-to-one or many-to-many." },
              { term: "Row explosion", definition: "An unexpected increase in rows after a join, caused by duplicate keys." },
              { term: "_merge indicator", definition: "A column added by merge(indicator=True) showing whether each row matched on both sides." },
              { term: "Assertion", definition: "A check that raises an error when a condition you expect to be true is false." },
            ],
            examples: [
              {
                title: "Finding the duplicate that broke a join",
                code: 'dupes = customers[customers.duplicated(subset="customer_id", keep=False)]\ndupes.sort_values("customer_id")',
                language: "python",
                note: "keep=False marks every copy of a duplicated key, so you can see all versions side by side and decide which is correct.",
              },
            ],
            scenario: {
              title: "Revenue that grew overnight",
              body: "A dashboard shows revenue up 12% after a data refresh, with no change in the business. The analyst finds that the customer table now contains a few customers twice after a CRM migration, so the orders-to-customers join duplicated their orders. Adding validate=\"many_to_one\" and a row-count assertion makes the pipeline fail on the next bad refresh instead of publishing inflated numbers.",
            },
            mistakes: [
              { mistake: "Assuming a lookup table has one row per key.", fix: "Check with is_unique or use validate=\"many_to_one\" in the merge." },
              { mistake: "Ignoring unmatched rows after a left join.", fix: "Use indicator=True and report how many rows did not match." },
              { mistake: "Fixing bad values silently, for example dropping negative quantities without telling anyone.", fix: "Count and log what you remove or change, and confirm the rule with the data owner." },
            ],
            practice: [
              {
                title: "Guard a join",
                prompt: "You join transactions (many rows per product_id) to products (should be one row per product_id) with a left join. Write the merge so it fails if products has duplicate product_ids, and count transactions without a matching product.",
                difficulty: "Medium",
                solution: 'merged = transactions.merge(\n    products, on="product_id", how="left",\n    validate="many_to_one", indicator=True,\n)\nmissing = (merged["_merge"] == "left_only").sum()',
                explanation: "validate raises MergeError on duplicate product_ids; the indicator column identifies unmatched transactions.",
              },
              {
                title: "Write three checks",
                prompt: "For a cleaned orders DataFrame, write assertions that order_id is unique, no order_date is in the future and every unit_price is positive.",
                difficulty: "Easy",
                solution: 'assert orders["order_id"].is_unique\nassert (orders["order_date"] <= pd.Timestamp.today()).all()\nassert (orders["unit_price"] > 0).all()',
                explanation: "Each assertion states one assumption; any violation stops the pipeline with an error.",
              },
            ],
            interview: [
              {
                q: "After a join, your totals are higher than expected. How do you investigate?",
                a: "Compare row counts before and after the join. If the count grew, the right-hand table probably has duplicate keys, so I check duplicated(subset=key, keep=False) to see them. I then fix the source or deduplicate with a clear rule, and add validate= to the merge and a row-count assertion so it cannot happen silently again.",
              },
            ],
            summary: [
              "Profile shape, types, missing values, duplicates and ranges before analysing.",
              "merge validate= checks cardinality; indicator=True shows unmatched rows.",
              "Assertions make assumptions explicit and stop bad data early.",
            ],
          },
          quiz: [
            mc(
              "orders has 1,000 rows. customers has 500 rows, but 5 customer_ids appear twice. What happens with this merge?",
              [
                "pandas raises a MergeError",
                "The result has exactly 1,000 rows",
                "The duplicate customers are dropped automatically",
                "The result has 500 rows",
              ],
              "validate=\"many_to_one\" requires unique keys in the right DataFrame, so duplicates raise MergeError.",
              { type: "output_prediction", code: 'orders.merge(customers, on="customer_id", how="left", validate="many_to_one")', codeLanguage: "python" },
            ),
            mc(
              "After merge(..., how=\"left\", indicator=True), what does _merge == \"left_only\" mean?",
              [
                "The left row had no match in the right DataFrame",
                "The row exists only in the right DataFrame",
                "The row matched more than once",
                "The row has missing values in the left DataFrame",
              ],
              "left_only means no matching key was found on the right.",
            ),
            ms(
              "Which checks help catch a join that duplicated rows?",
              [
                ["Comparing len(merged) with len(left table)", true],
                ["merge(..., validate=\"many_to_one\")", true],
                ["Checking the key with right[\"key\"].is_unique", true],
                ["Sorting the result by the key", false],
              ],
              "Row counts, validate and key uniqueness all detect duplication; sorting only reorders rows.",
            ),
            mc(
              "A refresh doubles some customers in the lookup table and revenue jumps 12%. What is the most robust fix for the pipeline?",
              [
                "Deduplicate with a clear rule and add validate= plus a row-count assertion",
                "Divide revenue by 1.12",
                "Switch the merge to an inner join",
                "Remove the customer join from the report",
              ],
              "Fix the cause, then add checks that fail loudly if it happens again.",
              { type: "business_case" },
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A notebook gives different KPI totals depending on which cells were run. What is the best structural fix?",
          [
            "Rewrite the cleaning as a single chain or sequence of pure functions and rerun top to bottom",
            "Add more print statements",
            "Save the DataFrame to CSV after every cell",
            "Use apply(axis=1) for every transformation",
          ],
          "A pipeline without hidden state gives the same result every run.",
          { type: "business_case" },
        ),
        mc(
          "Which change usually gives the biggest speed-up for a script that assigns customer tiers with iterrows over millions of rows?",
          ["Replacing the loop with np.select", "Converting order_id to category", "Sorting the DataFrame first", "Using print less often"],
          "Removing the per-row Python loop is the main win; dtype changes mainly help memory.",
          { type: "scenario" },
        ),
      ],
    },
  ],
};
