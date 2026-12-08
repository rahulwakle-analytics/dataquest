import { mc, tf, type CourseSeed } from "../seed-types";

export const businessAnalytics: CourseSeed[] = [
  {
    slug: "business-metrics",
    title: "Business Metrics and Analysis",
    level: "beginner",
    summary: "The metrics businesses run on, and how to analyse funnels, cohorts and unit economics.",
    description:
      "Learn the language of business performance: revenue, margin, customer acquisition cost, lifetime value, churn, funnels and cohorts. Each lesson uses a worked example with real arithmetic you can check.",
    modules: [
      {
        slug: "core-metrics",
        title: "Core business metrics",
        summary: "Revenue, profit and customer economics.",
        lessons: [
          {
            slug: "revenue-and-margin",
            title: "Revenue, profit and margin",
            summary: "The difference between growing sales and growing profit.",
            minutes: 10,
            content: {
              objectives: ["Calculate gross profit and gross margin", "Explain the difference between margin and markup", "Recognise when revenue growth hides falling profit"],
              explanation: [
                "Revenue is the money from sales. Gross profit is revenue minus the cost of goods sold (COGS), the direct cost of the products sold. Gross margin is gross profit as a percentage of revenue.",
                "Margin and markup are often confused. If you buy an item for 60 and sell it for 100, gross profit is 40. The margin is 40 ÷ 100 = 40%, while the markup is 40 ÷ 60 ≈ 66.7%.",
                "A business can grow revenue while profit falls, for example by discounting heavily or selling more of a low-margin product. Analysts report margin alongside revenue so that kind of growth is visible.",
              ],
              keyTerms: [
                { term: "COGS", definition: "Cost of goods sold: the direct cost of the products or services sold." },
                { term: "Gross profit", definition: "Revenue minus COGS." },
                { term: "Gross margin", definition: "Gross profit ÷ revenue." },
                { term: "Markup", definition: "Gross profit ÷ cost." },
              ],
              examples: [{ title: "Gross margin", code: "Revenue          = 200,000\nCOGS             = 130,000\nGross profit     =  70,000\nGross margin     = 70,000 ÷ 200,000 = 35%", note: "Margin is always relative to revenue." }],
              mistakes: [
                { mistake: "Calling markup \"margin\".", fix: "Margin divides by revenue; markup divides by cost." },
                { mistake: "Celebrating revenue growth without checking margin.", fix: "Report revenue and margin together." },
              ],
              summary: ["Gross profit = revenue − COGS.", "Margin is on revenue, markup on cost.", "Revenue growth can hide falling profit."],
            },
            quiz: [
              mc(
                "A product costs 60 to make and sells for 100. What is the gross margin?",
                ["40%", "66.7%", "60%", "160%"],
                "Gross margin = (100 − 60) ÷ 100 = 40%. 66.7% is the markup (40 ÷ 60).",
                { type: "output_prediction" },
              ),
              mc(
                "Revenue grew 15% but gross profit fell. Which explanation is most plausible?",
                ["Sales shifted towards lower-margin products or deeper discounts", "Revenue was calculated incorrectly", "COGS must have fallen", "Gross profit cannot fall when revenue grows"],
                "If the mix moves to lower-margin items, or discounts deepen, profit can fall as revenue rises.",
                { type: "business_case" },
              ),
              tf("Markup and margin are two names for the same calculation.", false, "Margin divides profit by revenue, markup divides profit by cost, so markup is always larger."),
            ],
          },
          {
            slug: "cac-ltv-churn",
            title: "CAC, lifetime value and churn",
            summary: "Unit economics for subscription and repeat-purchase businesses.",
            minutes: 13,
            content: {
              objectives: ["Calculate customer acquisition cost", "Estimate a simple customer lifetime value", "Explain how churn affects lifetime value"],
              explanation: [
                "Customer acquisition cost (CAC) is the sales and marketing spend in a period divided by the number of new customers acquired in that period. If a company spends 50,000 and gains 500 customers, CAC is 100.",
                "Churn rate is the share of customers who leave in a period. If you start the month with 2,000 subscribers and 100 cancel, monthly churn is 5%. A simple estimate of average customer lifetime is 1 ÷ churn, so 5% monthly churn implies about 20 months.",
                "A simple lifetime value (LTV) multiplies the monthly gross profit per customer by the expected lifetime. At 10 gross profit per month and 20 months, LTV is about 200. A healthy business usually needs LTV comfortably above CAC; a ratio around 3:1 is a common rule of thumb.",
              ],
              keyTerms: [
                { term: "CAC", definition: "Sales and marketing spend ÷ new customers acquired." },
                { term: "Churn rate", definition: "Customers lost in a period ÷ customers at the start of the period." },
                { term: "LTV", definition: "The gross profit a customer is expected to generate over their lifetime." },
                { term: "Payback period", definition: "How many months of gross profit it takes to recover CAC." },
              ],
              examples: [{ title: "Unit economics", code: "Monthly price        = 25\nGross margin         = 40%  → 10 gross profit / month\nMonthly churn        = 5%   → lifetime ≈ 1 ÷ 0.05 = 20 months\nLTV                  ≈ 10 × 20 = 200\nCAC                  = 100\nLTV : CAC            = 2 : 1\nPayback              = 100 ÷ 10 = 10 months", note: "Reducing churn to 4% would raise the lifetime to 25 months and LTV to 250." }],
              mistakes: [
                { mistake: "Using revenue instead of gross profit in LTV.", fix: "Use gross profit, otherwise LTV overstates what a customer is worth." },
                { mistake: "Comparing CAC across periods with very different marketing mixes.", fix: "Break CAC down by channel." },
              ],
              summary: ["CAC = spend ÷ new customers.", "Lifetime ≈ 1 ÷ churn for a constant churn rate.", "Compare LTV with CAC to judge growth."],
            },
            quiz: [
              mc(
                "A company spent 30,000 on marketing and acquired 600 new customers. What is the CAC?",
                ["50", "20", "600", "18,000"],
                "CAC = 30,000 ÷ 600 = 50.",
                { type: "output_prediction" },
              ),
              mc(
                "Monthly churn is 4%. Using the simple formula, what is the expected customer lifetime?",
                ["25 months", "4 months", "40 months", "96 months"],
                "Lifetime ≈ 1 ÷ churn = 1 ÷ 0.04 = 25 months.",
                { type: "output_prediction" },
              ),
              mc(
                "LTV is 150 and CAC is 200. What does this suggest?",
                ["Each new customer is expected to lose money; acquisition is not yet sustainable", "The business is very healthy", "CAC should be increased", "Churn must be zero"],
                "If customers generate less gross profit than they cost to acquire, growth destroys value.",
                { type: "business_case" },
              ),
            ],
          },
        ],
      },
      {
        slug: "customer-behaviour",
        title: "Analysing customer behaviour",
        summary: "Funnels and cohorts.",
        lessons: [
          {
            slug: "funnel-analysis",
            title: "Funnel analysis",
            summary: "Find where customers drop out of a process.",
            minutes: 11,
            content: {
              objectives: ["Build a conversion funnel from event counts", "Calculate step and overall conversion rates", "Prioritise the step with the biggest opportunity"],
              explanation: [
                "A funnel tracks how many users complete each step of a process, such as visit → product view → add to cart → checkout → purchase. Each step's conversion rate is users at that step ÷ users at the previous step.",
                "Overall conversion is final-step users ÷ first-step users. Looking at the step rates shows where the biggest drop happens, which is often the best place to investigate.",
                "Make sure steps are counted consistently: the same users, in the same order, within a defined time window. Otherwise a funnel can show more users at a later step than an earlier one.",
              ],
              keyTerms: [
                { term: "Funnel", definition: "A sequence of steps users take towards a goal." },
                { term: "Step conversion", definition: "Users at a step ÷ users at the previous step." },
                { term: "Drop-off", definition: "Users who reach a step but not the next one." },
              ],
              examples: [{ title: "Checkout funnel", code: "Product view   10,000\nAdd to cart     2,000   (20%)\nCheckout        1,200   (60%)\nPurchase          900   (75%)\nOverall: 900 ÷ 10,000 = 9%", note: "The view → cart step loses the most users, so start there." }],
              mistakes: [{ mistake: "Comparing funnels that use different time windows.", fix: "Fix the window, such as 7 days from first step, and apply it everywhere." }],
              summary: ["Step conversion shows where users drop.", "Overall conversion = last ÷ first.", "Define users, order and time window consistently."],
            },
            quiz: [
              mc(
                "1,000 users start checkout and 650 complete payment. What is the step conversion rate?",
                ["65%", "35%", "6.5%", "154%"],
                "650 ÷ 1,000 = 65%.",
                { type: "output_prediction" },
              ),
              mc(
                "Funnel: View 20,000 → Cart 2,000 → Checkout 1,600 → Purchase 1,400. Which step has the lowest conversion?",
                ["View → Cart (10%)", "Cart → Checkout (80%)", "Checkout → Purchase (87.5%)", "All steps convert equally"],
                "Only 10% of viewers add to cart, by far the largest drop-off.",
                { type: "scenario" },
              ),
              tf("A funnel's overall conversion rate is the last step's users divided by the first step's users.", true, "It measures the share of starters who complete the whole process."),
            ],
          },
          {
            slug: "cohort-analysis",
            title: "Cohort retention analysis",
            summary: "Group customers by start date to see whether retention is improving.",
            minutes: 12,
            content: {
              objectives: ["Define a cohort", "Read a cohort retention table", "Explain why cohorts beat overall averages for retention"],
              explanation: [
                "A cohort is a group of customers who share a starting event in the same period, for example everyone who signed up in January. Cohort analysis tracks each group over time since that start.",
                "A retention table has one row per cohort and one column per period since start (month 0, month 1, month 2...). Each cell shows the share of the cohort still active. Reading down a column compares cohorts at the same age.",
                "Overall active-user counts mix new and old customers, so growth in sign-ups can hide worsening retention. Cohorts separate those effects and show whether product changes actually improved how long customers stay.",
              ],
              keyTerms: [
                { term: "Cohort", definition: "Customers grouped by a shared start period." },
                { term: "Retention rate", definition: "Share of a cohort still active after a given number of periods." },
                { term: "Cohort age", definition: "Periods since the cohort's start, such as month 3." },
              ],
              examples: [{ title: "Retention table", code: "Cohort  M0    M1    M2    M3\nJan    100%   42%   31%   27%\nFeb    100%   45%   34%   30%\nMar    100%   51%   39%", note: "Reading down M1: retention improved from 42% to 51% after a March onboarding change." }],
              mistakes: [{ mistake: "Judging retention from total active users.", fix: "Compare cohorts at the same age." }],
              summary: ["A cohort shares a start period.", "Compare cohorts down a column at the same age.", "Cohorts separate acquisition growth from retention."],
            },
            quiz: [
              mc(
                "In a retention table, how do you compare whether newer cohorts retain better?",
                ["Compare values down the same column (same cohort age)", "Compare values across a single row", "Look only at month 0", "Add up every cell"],
                "Same column means same age, so the comparison is fair.",
              ),
              mc(
                "Total active users grew 20% last quarter, yet month-3 retention fell for each new cohort. What is the most likely explanation?",
                ["Strong sign-up growth is masking worse retention", "Retention must actually be improving", "The cohort table is wrong", "Active users and retention are unrelated"],
                "New customers inflate totals even when each cohort keeps fewer users.",
                { type: "business_case" },
              ),
              tf("Every cohort's month 0 retention is 100% by definition.", true, "Month 0 is the start period, so every member of the cohort is counted as active."),
            ],
          },
        ],
      },
    ],
  },
];
