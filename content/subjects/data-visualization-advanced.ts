import { mc, ms, tf, type CourseSeed } from "../seed-types";

/** Intermediate data visualization: dashboards and data storytelling. */
export const dataVizIntermediate: CourseSeed = {
  slug: "dashboards-and-storytelling",
  title: "Dashboards and Data Storytelling",
  level: "intermediate",
  summary: "Design KPI dashboards people use and present findings as a clear story.",
  description:
    "Move from single charts to complete communication: KPIs with the right context, dashboard layouts that answer questions in seconds, and presentations that lead an audience from the problem to a recommendation. The principles apply in any tool.",
  modules: [
    {
      slug: "dashboard-design",
      title: "Dashboard design",
      summary: "KPIs and layouts that answer questions at a glance.",
      lessons: [
        {
          slug: "kpi-design",
          title: "Designing KPIs that mean something",
          summary: "Give every number a comparison, a definition and an owner.",
          minutes: 13,
          content: {
            objectives: [
              "Explain why a KPI needs comparison context",
              "Write a clear KPI definition",
              "Choose between leading and lagging indicators",
            ],
            explanation: [
              "A number on its own cannot be judged. \"Revenue: £1.2m\" raises the question: is that good? Every KPI needs at least one comparison: against target, the previous period, the same period last year, or a benchmark. Show the comparison as a difference or percentage next to the value, and say what it is compared with.",
              "Each KPI needs a written definition: what is counted, what is excluded, the time window, and the data source. \"Active customers\" can mean a login in the last 7 days, an order in the last 90 days or a paid subscription. If two dashboards use different definitions, meetings turn into arguments about numbers instead of decisions.",
              "Lagging indicators, such as revenue or churn, report results after the fact. Leading indicators, such as trial sign-ups, pipeline value or support backlog, move earlier and give time to act. A good operational dashboard pairs each lagging outcome with one or two leading drivers.",
              "Fewer KPIs are better. A dashboard with 25 equally sized numbers has no message. Choose the handful that match the audience's decisions, and move the rest to a detail page.",
            ],
            keyTerms: [
              { term: "KPI", definition: "Key performance indicator: a measure tied to an objective that someone is responsible for." },
              { term: "Leading indicator", definition: "A measure that changes before the outcome it predicts." },
              { term: "Lagging indicator", definition: "A measure of results that have already happened." },
              { term: "Metric definition", definition: "A written rule for exactly how a metric is calculated, including filters and time window." },
            ],
            examples: [
              {
                title: "A KPI card with context",
                note: "Instead of \"Orders: 18,420\", show \"Orders: 18,420, +6% vs last week, 3% below target\", with a small sparkline of the last 12 weeks. The reader immediately sees direction, size and status, and the status is written in words, not only shown by colour.",
              },
            ],
            scenario: {
              title: "Two versions of churn",
              body: "Finance reports monthly churn of 2.1% and the product team reports 3.4%. The analyst finds finance counts cancelled paid subscriptions, while product counts any account inactive for 30 days. They publish a metric definition page, rename the product measure to \"inactivity rate\", and both dashboards link to the definitions.",
            },
            mistakes: [
              { mistake: "Showing KPIs without a comparison.", fix: "Add the target, previous period or prior year next to each value." },
              { mistake: "Using red and green alone to show status.", fix: "Add an icon or text such as \"below target\" so the status is clear without colour." },
              { mistake: "Including every available metric.", fix: "Pick the few KPIs linked to the audience's decisions; move the rest to detail pages." },
            ],
            practice: [
              {
                title: "Define a KPI",
                prompt: "Write a precise definition for \"monthly active users\" for a mobile banking app.",
                difficulty: "Medium",
                solution: "The number of distinct customers who logged in to the app at least once during the calendar month, excluding staff and test accounts, counted from the authentication log in the customer data warehouse.",
                explanation: "It states what is counted (distinct customers), the event (log in), the window (calendar month), exclusions and source.",
              },
            ],
            interview: [
              {
                q: "How do you decide which KPIs go on an executive dashboard?",
                a: "I start from the decisions the audience makes and the objectives they own, then choose a small set of outcome KPIs with one or two leading indicators each. Each KPI gets a clear definition and a comparison, such as target or prior year, so the reader can judge it without asking.",
              },
            ],
            summary: [
              "Every KPI needs a comparison and a written definition.",
              "Pair lagging outcomes with leading drivers.",
              "Show fewer, more relevant KPIs.",
            ],
          },
          quiz: [
            mc(
              "Which KPI display is most useful to a manager?",
              ["Revenue £1.2m, 4% above target, +9% vs last year", "Revenue £1.2m", "Revenue £1,203,417.22", "Revenue shown as a 3D gauge"],
              "Comparison context lets the reader judge performance immediately.",
            ),
            mc("Which is a leading indicator for next quarter's sales?", ["Value of the qualified sales pipeline", "Last quarter's revenue", "Annual profit", "Last month's churn"], "Pipeline value changes before sales are closed."),
            tf("Showing on-target and off-target status using only red and green is accessible to all readers.", false, "About 1 in 12 men has a colour vision deficiency; add text or icons."),
          ],
        },
        {
          slug: "dashboard-layout",
          title: "Dashboard layout and visual hierarchy",
          summary: "Arrange a dashboard so the most important answer is seen first.",
          minutes: 14,
          content: {
            objectives: [
              "Organise a dashboard from summary to detail",
              "Use position, size and grouping to create visual hierarchy",
              "Choose between strategic, operational and analytical dashboards",
            ],
            explanation: [
              "Readers of left-to-right languages typically scan a screen from the top left. Put the most important information there: usually the headline KPIs. Then show trends and breakdowns that explain them, and put detail tables at the bottom or on a separate page. This summary-to-detail order lets a reader stop as soon as they have their answer.",
              "Visual hierarchy comes from position, size, contrast and grouping. Make the most important elements larger and higher, align charts to a grid, and group related charts with whitespace rather than heavy borders. Keep consistent colours across charts: if North is blue in one chart, it must be blue in all of them.",
              "Know which kind of dashboard you are building. Strategic dashboards for executives show a few outcome KPIs over months. Operational dashboards for teams show current status and exceptions, often refreshed daily or more. Analytical dashboards for analysts allow filtering and exploration. Mixing all three on one page usually serves none of them well.",
              "Test with the \"five-second rule\": show the dashboard to someone in its audience for five seconds and ask what the main message is. If they cannot say, simplify.",
            ],
            keyTerms: [
              { term: "Visual hierarchy", definition: "The arrangement of elements so that their visual importance matches their importance to the reader." },
              { term: "Summary to detail", definition: "A layout that shows headline results first, followed by drivers and then detail." },
              { term: "Operational dashboard", definition: "A dashboard that monitors current activity and exceptions for people who act on them." },
            ],
            steps: [
              { title: "Audience and decisions", body: "Who uses it, how often, and what they decide with it." },
              { title: "Questions", body: "List the three to five questions the dashboard must answer." },
              { title: "Sketch", body: "Sketch on paper: KPIs at the top, explanatory charts below, detail last." },
              { title: "Build and test", body: "Build, then run the five-second test with a real user." },
            ],
            examples: [
              {
                title: "A sales dashboard layout",
                note: "Row 1: four KPI cards (revenue, orders, average order value, margin), each with target and prior-year comparison. Row 2: revenue trend line by week and a sorted bar chart of revenue by region. Row 3: a table of the top 20 products with variance to target. Filters for date and region sit in one consistent place at the top.",
              },
            ],
            scenario: {
              title: "The dashboard nobody opened",
              body: "Usage logs show a 14-chart operations dashboard is opened twice a month. Interviews reveal the team only needs to know which warehouses are behind on dispatch today. The analyst replaces it with an operational page: one KPI for orders not yet dispatched, a sorted bar of late orders by warehouse, and an exceptions table. Daily usage follows within a week.",
            },
            mistakes: [
              { mistake: "Putting filters and logos in the most prominent top-left position.", fix: "Reserve the top left for the main KPIs." },
              { mistake: "Using a different colour for the same category on different charts.", fix: "Define one colour mapping and reuse it across the dashboard." },
              { mistake: "Designing for every possible user at once.", fix: "Design for one audience and its decisions; build separate pages for other needs." },
            ],
            practice: [
              {
                title: "Plan a layout",
                prompt: "A customer support manager wants to see each morning whether the team is keeping up. List the elements of a one-page dashboard, top to bottom.",
                difficulty: "Medium",
                solution: "Top: KPI cards for open tickets, tickets older than the SLA, median first-response time and customer satisfaction, each compared with target. Middle: daily trend of new versus resolved tickets, and a sorted bar of overdue tickets by queue. Bottom: a table of the oldest overdue tickets with owner and age.",
                explanation: "It follows summary to detail and focuses on the manager's daily decision: where to put people today.",
              },
            ],
            interview: [
              {
                q: "How do you know whether a dashboard is working?",
                a: "I check that it is used by its intended audience, using view logs, and that they can answer its key questions quickly, using a short test with real users. I also ask whether decisions are made from it. If not, I revisit the questions it answers rather than adding more charts.",
              },
            ],
            summary: [
              "Lay out from summary to detail, with the key KPIs top left.",
              "Use size, position, alignment and consistent colour to show importance.",
              "Design for one audience and test with the five-second rule.",
            ],
          },
          quiz: [
            mc(
              "Where should the most important KPIs usually go on a dashboard for a left-to-right reading audience?",
              ["Top left", "Bottom right", "In a tooltip", "On a separate page"],
              "Readers usually start scanning at the top left.",
            ),
            mc(
              "A warehouse team checks a dashboard every morning to find late orders. What kind of dashboard is this?",
              ["Operational", "Strategic", "Exploratory analytical", "Infographic"],
              "It monitors current status and exceptions for people who act on them.",
              { type: "scenario" },
            ),
            ms(
              "Which techniques create visual hierarchy?",
              [
                ["Making key elements larger", true],
                ["Placing key elements higher on the page", true],
                ["Grouping related charts with whitespace", true],
                ["Giving every chart the same size and a bright border", false],
              ],
              "Size, position and grouping signal importance; uniform, heavily bordered charts flatten it.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "An executive dashboard shows 30 metrics with no targets. What is the best first improvement?",
          ["Reduce to the KPIs tied to executive decisions and add comparisons", "Add more colours", "Switch all charts to pie charts", "Add a 3D effect to the cards"],
          "Fewer, contextualised KPIs make the dashboard usable.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "data-storytelling",
      title: "Data storytelling",
      summary: "Turn analysis into a message an audience remembers and acts on.",
      lessons: [
        {
          slug: "story-structure",
          title: "Structuring a data story",
          summary: "Lead with the big idea and build from context to recommendation.",
          minutes: 13,
          content: {
            objectives: [
              "Write a one-sentence big idea for an analysis",
              "Structure a presentation as context, finding, implication and recommendation",
              "Adapt the level of detail to the audience",
            ],
            explanation: [
              "An analysis is not a story until it has a point. Before building slides, write the big idea in one sentence: what you found and what the audience should do about it. \"Late deliveries in the North are driving a third of our complaints; adding one evening route would cut them by half at a cost of £4,000 a month.\"",
              "A simple structure works for most business audiences. Context: why this matters and what was asked. Finding: what the data show, with the one or two charts that prove it. Implication: what it means for the business, in money, customers or risk. Recommendation: the decision you propose, with its trade-offs.",
              "Executives usually want the answer first. Open with the big idea and recommendation, then provide the evidence. For a working team that will challenge the method, show more of the analysis, but still lead with the conclusion.",
              "Leave out the analysis journey. The audience does not need every query you ran. Keep supporting detail in an appendix for questions.",
              "Be honest about uncertainty. State the assumptions, the data limitations and what would change your recommendation. Credibility is easier to keep than to rebuild.",
            ],
            keyTerms: [
              { term: "Big idea", definition: "A single sentence stating the main finding and what the audience should do." },
              { term: "Context-finding-implication-recommendation", definition: "A simple narrative structure for presenting analysis to decision-makers." },
              { term: "Appendix", definition: "Supporting detail kept out of the main story but available for questions." },
            ],
            examples: [
              {
                title: "Weak and strong openings",
                note: "Weak: \"Today I'll walk through the customer survey results.\" Strong: \"Customers who wait more than two days for a reply are three times as likely to cancel. I recommend a 24-hour response target, which needs two more agents.\"",
              },
            ],
            scenario: {
              title: "Ten minutes with the board",
              body: "An analyst has 40 slides from a pricing study and a 10-minute slot. They write the big idea, keep four slides (the problem, the key price-sensitivity chart, the revenue impact of two options, and the recommendation) and move the rest to an appendix. The board approves a pilot in the meeting.",
            },
            mistakes: [
              { mistake: "Presenting the analysis in the order you did it.", fix: "Present in the order the audience needs: conclusion, evidence, recommendation." },
              { mistake: "Ending with \"any questions?\" and no recommendation.", fix: "End with a specific decision or next step." },
              { mistake: "Hiding uncertainty to sound confident.", fix: "State the key assumptions and limitations briefly and clearly." },
            ],
            practice: [
              {
                title: "Write the big idea",
                prompt: "Analysis shows that customers who use the mobile app order 2.3 times as often as web-only customers, and only 18% of customers have installed the app. Write a one-sentence big idea for the marketing director.",
                difficulty: "Easy",
                solution: "App users order more than twice as often as web-only customers but only 18% have the app, so we should test an app-install incentive at checkout to grow repeat orders.",
                explanation: "It states the finding, the gap and a concrete action. A careful version adds that app users may differ in other ways, which is why a test is proposed rather than a rollout.",
              },
            ],
            interview: [
              {
                q: "How do you present findings to a non-technical executive?",
                a: "I open with the main finding and recommendation in one or two sentences, show one or two clear charts as evidence, quantify the business impact and the trade-offs, and keep the method in an appendix. I state key assumptions briefly so the decision is made with the right level of confidence.",
              },
            ],
            summary: [
              "Write the big idea in one sentence before making slides.",
              "Use context, finding, implication, recommendation; lead with the answer for executives.",
              "Cut the analysis journey and be honest about uncertainty.",
            ],
          },
          quiz: [
            mc(
              "Which is the strongest opening for an executive presentation?",
              [
                "\"Delivery delays cost us £180k a year in refunds; a second carrier in the North would halve that.\"",
                "\"First, let me explain how I cleaned the data.\"",
                "\"This presentation covers 35 charts on deliveries.\"",
                "\"I'm not sure what the data show yet.\"",
              ],
              "It leads with the finding, its value and a recommendation.",
              { type: "business_case" },
            ),
            mc(
              "Where should detailed methodology usually go in a presentation to decision-makers?",
              ["In an appendix, available for questions", "On the first slide", "Nowhere; it should not be documented", "Spread across every slide"],
              "Keep the main story focused; keep detail ready for questions.",
            ),
            tf("A data story should include every analysis step so the audience can follow your process.", false, "Show the evidence needed for the decision; keep the process in an appendix."),
          ],
        },
        {
          slug: "titles-and-annotation",
          title: "Action titles and annotation",
          summary: "Make each chart state its point so the reader cannot miss it.",
          minutes: 12,
          content: {
            objectives: [
              "Write action titles that state the takeaway of a chart",
              "Use annotations and highlight colour to direct attention",
              "Remove elements that compete with the message",
            ],
            explanation: [
              "A descriptive title such as \"Revenue by month\" tells the reader what the chart shows; an action title tells them what it means: \"Revenue recovered to pre-campaign levels by June\". Readers often read only the title, so put the takeaway there.",
              "Annotations explain what the reader would otherwise have to guess: a label on the month a price change happened, a note on an outlier, or a direct label on the line that matters. Direct labels at the end of lines are easier to read than a separate legend.",
              "Use colour deliberately. Show most data in a neutral grey and the series or bars that carry the message in one accent colour. If everything is highlighted, nothing is.",
              "Remove what competes with the message: heavy gridlines, borders, unnecessary decimal places, redundant axis labels and default legends when direct labels are used. Each removal makes the important part stand out more.",
              "Check that the title is true for the chart. If the title says sales are rising but the last two points fall, either change the title or explain the dip.",
            ],
            keyTerms: [
              { term: "Action title", definition: "A chart title that states the main takeaway rather than describing the data." },
              { term: "Annotation", definition: "Text or marks added to a chart to explain specific points or events." },
              { term: "Direct labelling", definition: "Placing labels next to the data they describe instead of in a separate legend." },
            ],
            examples: [
              {
                title: "From descriptive to action title",
                note: "Descriptive: \"Support tickets by week, 2025\". Action: \"Tickets fell 30% after the new help centre launched in week 18\". Add a vertical line at week 18 labelled \"Help centre launch\", show the line in grey before and teal after.",
              },
            ],
            scenario: {
              title: "The chart the CFO remembered",
              body: "A cost review deck had 12 charts with titles like \"Opex by category\". The analyst rewrites each as an action title, greys out the stable categories and highlights the two growing ones. In the follow-up meeting, the CFO quotes the title \"Cloud costs doubled in 18 months while usage grew 20%\" from memory.",
            },
            mistakes: [
              { mistake: "Using titles that only describe the axes.", fix: "State the takeaway in the title." },
              { mistake: "Highlighting many series in bright colours.", fix: "Grey out context; use one accent colour for the message." },
              { mistake: "Writing a title that the chart does not support.", fix: "Check the title against the data and qualify it where needed." },
            ],
            practice: [
              {
                title: "Rewrite the title",
                prompt: "A bar chart titled \"Conversion rate by traffic source\" shows email at 6.1%, organic at 3.2%, paid social at 1.1% and paid search at 2.8%. Write an action title.",
                difficulty: "Easy",
                solution: "Email converts at nearly twice the rate of any other channel; paid social trails at 1.1%.",
                explanation: "The title states the comparison the chart is meant to show. Choose which point to stress based on the decision being discussed.",
              },
            ],
            interview: [
              {
                q: "How do you make sure a stakeholder takes the right message from a chart?",
                a: "I use an action title that states the takeaway, highlight only the data that carries the message with one accent colour, add short annotations for important events or outliers, and remove clutter. Then I check the title is fully supported by the data.",
              },
            ],
            summary: [
              "Action titles state the takeaway.",
              "Annotate events and use one accent colour against grey.",
              "Remove clutter, and make sure the title is supported by the data.",
            ],
          },
          quiz: [
            mc(
              "Which is an action title?",
              ["Returns doubled after the free-returns policy began in March", "Returns by month", "Chart 4: returns", "Monthly returns data, 2025"],
              "It states what the chart shows and why it matters.",
            ),
            mc(
              "A line chart shows eight product lines. You want to stress that one is declining. What is the best colour approach?",
              ["Grey for seven lines and one accent colour for the declining line", "Eight bright, distinct colours", "Red for all lines", "A rainbow gradient"],
              "Highlighting only the line that carries the message directs attention.",
            ),
            tf("Direct labels next to lines are usually easier to read than a separate legend.", true, "They avoid back-and-forth between the legend and the data."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "You have 15 minutes with a sales director. Which plan is best?",
          ["Big idea first, two supporting charts with action titles, recommendation, appendix for detail", "All 25 charts in the order you made them", "A live tour of the raw data", "Methodology first, conclusions at the end if time allows"],
          "Lead with the answer and keep the evidence focused.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};

/** Advanced data visualization: specialised comparison charts, small multiples, uncertainty and interactivity. */
export const dataVizAdvanced: CourseSeed = {
  slug: "advanced-visualization",
  title: "Advanced Visualization Techniques",
  level: "advanced",
  summary: "Specialised comparison charts, small multiples, showing uncertainty and interactive dashboards.",
  description:
    "Go beyond bars and lines with chart forms built for specific business questions: slope, dumbbell, bullet and waterfall charts, small multiples for many series, honest displays of uncertainty, and interactive dashboards that support exploration without confusing users.",
  modules: [
    {
      slug: "specialised-charts",
      title: "Specialised charts",
      summary: "Chart forms designed for specific comparisons.",
      lessons: [
        {
          slug: "comparison-charts",
          title: "Slope, dumbbell, bullet and waterfall charts",
          summary: "Pick a chart built for the exact comparison you need.",
          minutes: 15,
          content: {
            objectives: [
              "Use slope and dumbbell charts to compare two points in time or two groups",
              "Use bullet charts to compare actuals with targets",
              "Use waterfall charts to explain how a total changed",
            ],
            explanation: [
              "A slope chart connects each category's value at two points in time with a line. Rising and falling lines, and lines that cross, are easy to see. It works well for up to about 10 to 15 categories, such as satisfaction scores by store this year versus last year.",
              "A dumbbell (or dot plot) chart shows two values per category as dots joined by a line, sorted by gap or by value. It is a compact way to show gaps, such as male and female pay by department, or target versus actual by region.",
              "A bullet chart, designed by Stephen Few as a compact alternative to gauges, shows an actual value as a bar, a target as a short line, and qualitative ranges (poor, satisfactory, good) as shaded bands behind it. Many bullet charts fit in the space of one gauge and are easier to compare.",
              "A waterfall chart explains how you got from a starting value to an ending value through positive and negative contributions: last year's profit, plus volume growth, minus price discounts, minus higher costs, equals this year's profit. It is a standard chart in finance for bridges and variance analysis.",
              "Each of these charts needs a short explanation the first time an audience sees it. If your audience has never seen a dumbbell chart, a sorted bar chart of the gap may be the better choice.",
            ],
            keyTerms: [
              { term: "Slope chart", definition: "Lines connecting each category's values at two points, showing direction and size of change." },
              { term: "Dumbbell chart", definition: "Two dots per category joined by a line to show the gap between two values." },
              { term: "Bullet chart", definition: "A bar for the actual value with a target marker and shaded performance bands." },
              { term: "Waterfall chart", definition: "A chart showing how sequential positive and negative contributions move a starting value to an ending value." },
            ],
            examples: [
              {
                title: "A profit bridge",
                note: "Profit last year £2.0m → +£0.6m volume → +£0.2m price → −£0.4m cost of goods → −£0.1m logistics → £2.3m this year. In a waterfall chart, the start and end bars sit on the axis and each step floats from the previous total, coloured by direction and labelled with its value.",
              },
            ],
            scenario: {
              title: "Why did margin fall?",
              body: "The finance director asks why gross margin fell from 42% to 38%. The analyst builds a waterfall of the four-point fall: −2.1 points from product mix, −1.5 from discounting and −0.4 from freight costs. The chart turns a vague concern into three specific levers to discuss.",
            },
            mistakes: [
              { mistake: "Using gauges for every KPI on a dashboard.", fix: "Use bullet charts, which show actual, target and ranges in far less space." },
              { mistake: "Plotting too many categories on a slope chart.", fix: "Limit to about 15 or highlight a few lines and grey out the rest." },
              { mistake: "Unlabelled waterfall steps.", fix: "Label every step with its value and use colour plus a sign (+/−) to show direction." },
            ],
            practice: [
              {
                title: "Choose the chart",
                prompt: "Pick a chart for each: (a) how each of 8 regions' NPS changed from 2024 to 2025; (b) how this year's revenue moved from last year's through price, volume and churn; (c) progress of 12 sales reps against quota with performance bands.",
                difficulty: "Medium",
                solution: "(a) Slope chart (or dumbbell). (b) Waterfall chart. (c) Bullet charts, one per rep, sorted by attainment.",
                explanation: "Each chart form is matched to a specific comparison: change between two points, a bridge, and actual versus target.",
              },
            ],
            interview: [
              {
                q: "How would you explain a change in profit between two years visually?",
                a: "With a waterfall chart: start with last year's profit, add or subtract each driver such as volume, price, cost of goods and overheads, and end with this year's profit. Each step is labelled, so the audience sees which drivers mattered most.",
              },
            ],
            summary: [
              "Slope and dumbbell charts compare two values per category.",
              "Bullet charts compare actuals to targets compactly.",
              "Waterfall charts explain how a total changed.",
            ],
          },
          quiz: [
            mc("Which chart best explains how last year's profit became this year's profit?", ["Waterfall chart", "Pie chart", "Scatter plot", "Histogram"], "A waterfall shows each positive and negative contribution between two totals.", { type: "business_case" }),
            mc(
              "What does a bullet chart show?",
              ["An actual value, a target marker and qualitative performance bands", "Only a target", "A distribution of values", "Changes between two years for many categories"],
              "The bullet chart was designed as a compact alternative to gauges.",
            ),
            mc(
              "You want to show the gap between planned and actual headcount for 12 departments, sorted by gap size. Which chart is a strong choice?",
              ["Dumbbell chart", "Waterfall chart", "Pie chart", "Area chart"],
              "Two dots per department joined by a line make the gap clear.",
              { type: "scenario" },
            ),
          ],
        },
        {
          slug: "small-multiples",
          title: "Small multiples",
          summary: "Compare many series with a grid of consistent small charts.",
          minutes: 13,
          content: {
            objectives: [
              "Explain when small multiples beat a single crowded chart",
              "Choose shared or independent axes deliberately",
              "Order panels so patterns are easy to find",
            ],
            explanation: [
              "A line chart with 12 coloured lines is often called a spaghetti chart: the lines cross, the colours are hard to match to the legend and no pattern stands out. Small multiples split the data into a grid of small charts with the same design, one per category, so the eye can compare shapes across panels.",
              "Shared axes are the default, because they make panels directly comparable: a taller line really means a larger value. Use independent y-axes only when you care about each panel's shape rather than its size, and say so clearly, because readers will assume panels are comparable.",
              "Order panels meaningfully: by size, by growth, by geography or by a natural sequence. Alphabetical order is rarely the most useful. Adding a light grey line for the overall total in every panel gives each one a reference point.",
              "Most tools support small multiples directly: facets in Python plotting libraries (for example seaborn's relplot with col= or col_wrap=), the small multiples option in Power BI line and bar charts, and putting a dimension on rows or columns in Tableau.",
            ],
            keyTerms: [
              { term: "Small multiples", definition: "A grid of small charts with identical design, each showing a different subset of the data." },
              { term: "Spaghetti chart", definition: "A line chart with so many series that individual lines cannot be followed." },
              { term: "Shared axis", definition: "The same scale used in every panel, making values comparable across panels." },
            ],
            examples: [
              {
                title: "Regional sales trends",
                code: 'import seaborn as sns\nsns.relplot(data=df, x="month", y="sales", col="region", col_wrap=4, kind="line", height=2)',
                language: "python",
                note: "Each region gets its own panel with the same axes, ordered in a grid of four columns.",
              },
            ],
            scenario: {
              title: "Which product lines are seasonal?",
              body: "A buyer needs to know which of 16 product categories peak before Christmas. A single chart with 16 lines is unreadable. Small multiples with independent y-axes, clearly labelled, show that seven categories have a strong December peak, while the rest are flat. The buyer uses the grid to plan stock.",
            },
            mistakes: [
              { mistake: "Using independent y-axes without telling the reader.", fix: "Default to shared axes, and label clearly when panels use their own scale." },
              { mistake: "Ordering panels alphabetically.", fix: "Order by a meaningful measure, such as total sales or growth." },
              { mistake: "Making each panel too detailed.", fix: "Keep panels simple: minimal gridlines, shared axis labels at the edges." },
            ],
            practice: [
              {
                title: "Fix a spaghetti chart",
                prompt: "A line chart shows weekly website visits for 10 countries and is unreadable. Describe a better design.",
                difficulty: "Easy",
                solution: "Use small multiples: one small line chart per country in a 5 × 2 grid, shared y-axis, ordered by total visits, each panel with a light grey line for the average of all countries as reference.",
                explanation: "Each country is easy to read and compare against the same reference.",
              },
            ],
            interview: [
              {
                q: "When would you use small multiples?",
                a: "When I need to compare the pattern of a measure across many categories, such as trends by region, and a single chart would be cluttered. I keep the design identical in each panel, use shared axes unless there is a good reason not to, and order the panels meaningfully.",
              },
            ],
            summary: [
              "Small multiples replace crowded charts with a grid of identical small charts.",
              "Share axes by default; label independent axes clearly.",
              "Order panels meaningfully and add a reference line.",
            ],
          },
          quiz: [
            mc(
              "Why are shared y-axes the default for small multiples?",
              ["They make the size of values comparable across panels", "They look more colourful", "They make every panel show the same data", "They hide outliers"],
              "With the same scale, a taller line means a larger value in every panel.",
            ),
            mc("A chart has 14 overlapping lines. What is usually the best fix?", ["Small multiples", "Adding more colours", "A 3D line chart", "A pie chart"], "Splitting into panels removes the overlap."),
            tf("Panels in small multiples should usually be ordered alphabetically.", false, "A meaningful order, such as by size or growth, makes patterns easier to find."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "You need to show 10 KPIs against target on one screen. Which chart form uses space best?",
          ["Bullet charts", "Gauges", "Pie charts", "Donut charts"],
          "Bullet charts show actual, target and bands compactly and align well in a column.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "uncertainty-and-interaction",
      title: "Uncertainty and interaction",
      summary: "Show what you do not know, and let users explore safely.",
      lessons: [
        {
          slug: "visualising-uncertainty",
          title: "Visualising uncertainty",
          summary: "Show ranges, intervals and forecasts honestly.",
          minutes: 14,
          content: {
            objectives: [
              "Show confidence intervals and ranges on charts",
              "Display forecasts with prediction intervals",
              "Avoid false precision in labels and charts",
            ],
            explanation: [
              "Most numbers in analytics are estimates: survey results, A/B test effects and forecasts. Showing only a single value implies more certainty than exists. Error bars, shaded bands or ranges show the plausible values around an estimate.",
              "Always say what an interval represents. A 95% confidence interval for an A/B test effect is different from the range between the minimum and maximum, and from a forecast's prediction interval. Put the definition in a subtitle or footnote.",
              "For forecasts, show the history as a solid line and the forecast as a dashed line with a shaded prediction interval that widens over time. That widening is honest: the further ahead, the less certain the forecast.",
              "Avoid false precision. \"Forecast revenue: £4,382,917\" suggests accuracy to the pound. \"About £4.4m (likely range £4.0m to £4.8m)\" is more honest and easier to read.",
              "When comparing groups with intervals, overlapping intervals do not by themselves prove there is no significant difference. Show the difference and its interval directly if that is the decision being made.",
            ],
            keyTerms: [
              { term: "Error bar", definition: "A line on a chart showing the range of plausible values around an estimate." },
              { term: "Prediction interval", definition: "A range expected to contain a future observation with a stated probability." },
              { term: "False precision", definition: "Reporting more digits or certainty than the data support." },
            ],
            examples: [
              {
                title: "An A/B test result",
                note: "Instead of a bar chart of two conversion rates, show the estimated lift as a single dot at +0.8 points with a horizontal 95% interval from +0.2 to +1.4 points, and a vertical line at zero. Readers can see the effect is positive and how large it plausibly is.",
              },
            ],
            scenario: {
              title: "The forecast that was \"wrong\"",
              body: "Last year's demand forecast showed a single line, and actual demand came in 12% higher. Leadership concluded the forecast was wrong. This year the analyst shows the forecast with an 80% prediction interval, which is wide in peak months. Stock planning now uses the upper band for critical products, and stakeholders understand that results inside the band are expected.",
            },
            mistakes: [
              { mistake: "Showing estimates with no indication of uncertainty.", fix: "Add intervals or ranges and explain what they mean." },
              { mistake: "Reporting forecasts to the nearest pound.", fix: "Round to meaningful precision and give a range." },
              { mistake: "Concluding \"no difference\" because two intervals overlap.", fix: "Plot the difference with its own interval." },
            ],
            practice: [
              {
                title: "Rewrite a statement",
                prompt: "A survey of 400 customers gives satisfaction of 72.4318% with a 95% confidence interval of ±4.4 points. Rewrite the result for a dashboard.",
                difficulty: "Easy",
                solution: "Satisfaction: 72% (95% confidence interval 68% to 77%, based on 400 responses).",
                explanation: "Rounded to whole points, with the interval and sample size stated.",
              },
            ],
            interview: [
              {
                q: "How do you present a forecast to stakeholders?",
                a: "I show history and forecast together, with the forecast dashed and a shaded prediction interval that widens with time. I round to sensible precision, state what the interval means, and explain the main assumptions so people plan for the range rather than a single number.",
              },
            ],
            summary: [
              "Show intervals or ranges around estimates and say what they mean.",
              "Forecasts need prediction intervals that widen with time.",
              "Avoid false precision; overlapping intervals are not proof of no difference.",
            ],
          },
          quiz: [
            mc(
              "Which is the most honest way to report a forecast?",
              ["About £4.4m (likely range £4.0m to £4.8m)", "£4,382,917", "£4m-ish", "Exactly £4.4m"],
              "It gives sensible precision and a range.",
            ),
            mc(
              "Why should a forecast's prediction interval usually widen further into the future?",
              ["Uncertainty grows the further ahead you forecast", "To make the chart look balanced", "Because past data become less accurate", "It should not widen"],
              "More can change over a longer horizon, so the plausible range grows.",
            ),
            tf("If two 95% confidence intervals overlap, the difference between the groups is definitely not significant.", false, "Overlapping intervals can still correspond to a significant difference; test or plot the difference directly."),
          ],
        },
        {
          slug: "interactive-dashboards",
          title: "Designing interactive dashboards",
          summary: "Filters, drill-downs and tooltips that help rather than confuse.",
          minutes: 14,
          content: {
            objectives: [
              "Apply overview first, zoom and filter, details on demand",
              "Design filters and drill-downs that users understand",
              "Make interactive dashboards fast, accessible and trustworthy",
            ],
            explanation: [
              "A widely used guideline for interactive displays is \"overview first, zoom and filter, then details on demand\". Show the big picture by default, let users narrow down with filters or by clicking, and reveal exact values and record-level detail in tooltips or drill-through pages.",
              "Filters should be few, clearly labelled and in a consistent place. Always show which filters are active, for example \"Region: North · Last 90 days\", so a screenshot cannot be misread. Provide a reset option. Sensible defaults matter: most users never change them.",
              "Cross-filtering, where clicking a bar filters the other charts, is powerful but can surprise people. Make the effect visible, for example by highlighting the selected bar and showing the active selection in the header.",
              "Drill-down lets users move from summary to detail along a hierarchy such as year → quarter → month, or region → store. Keep the path visible, as a breadcrumb, so users know where they are and how to go back.",
              "Speed and access matter. Slow dashboards are abandoned, so pre-aggregate data, limit the number of charts on a page and avoid visuals that query millions of rows. Make sure filters work with the keyboard, charts have text alternatives or a table view, and that no information depends on hover alone, because touch screens have no hover.",
            ],
            keyTerms: [
              { term: "Details on demand", definition: "Showing precise values or record-level detail only when the user asks, such as through a tooltip or drill-through." },
              { term: "Cross-filtering", definition: "Selecting a mark in one chart filters or highlights the related data in other charts." },
              { term: "Drill-down", definition: "Navigating from a summary level to a more detailed level within a hierarchy." },
              { term: "Breadcrumb", definition: "A visible trail showing the user's current position in a drill path." },
            ],
            examples: [
              {
                title: "A filter header",
                note: "At the top of every page: \"Showing: Region North · Channel All · 1 Jan to 31 Mar 2026 · Reset filters\". Anyone reading a screenshot knows exactly which data are shown.",
              },
            ],
            scenario: {
              title: "Same dashboard, different numbers",
              body: "Two managers bring screenshots of the same dashboard with different revenue totals to a meeting. One had a channel filter applied that was hidden in a collapsed panel. The analyst adds a visible filter summary to every page and a reset button, and the confusion stops.",
            },
            mistakes: [
              { mistake: "Hiding active filters in a collapsed panel.", fix: "Display a summary of active filters on every page." },
              { mistake: "Putting essential information only in hover tooltips.", fix: "Keep key values visible; use tooltips for extra detail, and provide a table view." },
              { mistake: "Adding a filter for every column.", fix: "Offer the few filters that match users' questions; put the rest in an analytical page." },
            ],
            practice: [
              {
                title: "Design the interaction",
                prompt: "A regional sales dashboard is used by 40 store managers who each care about their own store, and by a regional director. Describe the filters and defaults you would use.",
                difficulty: "Medium",
                solution: "Default to the user's own store using row-level security or a saved default, with a store filter for the director. Include a date filter defaulting to the last full week with a prior-year comparison. Show the active store and dates in the header, offer a reset, and give the director a drill-down from region to store.",
                explanation: "Defaults match each audience's main question, and the visible filter state prevents misreading.",
              },
            ],
            interview: [
              {
                q: "What makes an interactive dashboard easy to use?",
                a: "A clear overview by default, a small number of well-labelled filters with visible state and a reset, interactions that behave predictably, detail available on demand, fast loading, and accessibility: keyboard-usable controls, text alternatives and nothing that depends only on hover or colour.",
              },
            ],
            summary: [
              "Overview first, zoom and filter, details on demand.",
              "Keep filters few, visible and resettable; show active state on every page.",
              "Make dashboards fast and accessible; do not rely on hover alone.",
            ],
          },
          quiz: [
            mc(
              "What is the main purpose of showing active filters in a dashboard header?",
              ["So readers, including screenshot viewers, know exactly which data are shown", "To decorate the page", "To slow down loading", "To hide the data source"],
              "Visible filter state prevents misinterpretation.",
            ),
            ms(
              "Which practices improve interactive dashboard accessibility?",
              [
                ["Making filters usable with a keyboard", true],
                ["Providing a table view or text alternative for charts", true],
                ["Putting key values only in hover tooltips", false],
                ["Using text or icons in addition to colour for status", true],
              ],
              "Hover-only information excludes keyboard and touch users.",
            ),
            mc(
              "Which sequence describes a good default interaction pattern?",
              ["Overview first, zoom and filter, then details on demand", "Details first, then overview", "Show every record by default", "Filters first, charts on request"],
              "Start broad and let users narrow down to detail.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Stakeholders keep treating a single-line forecast as a promise. What change helps most?",
          ["Show the forecast with a prediction interval and explain it", "Add more decimal places", "Remove the forecast", "Use a pie chart"],
          "Showing uncertainty sets accurate expectations.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
