import { mc, ms, tf, type CourseSeed } from "../seed-types";

/** Intermediate business analytics: profitability, pricing, segmentation and forecasting. */
export const businessIntermediate: CourseSeed = {
  slug: "commercial-analytics",
  title: "Commercial Analytics",
  level: "intermediate",
  summary: "Contribution margin, pricing and elasticity, RFM segmentation and forecasting basics.",
  description:
    "The analyses commercial teams ask for most: which products and customers really make money, how price changes affect revenue, how to segment customers by behaviour, and how to produce a forecast with an honest accuracy measure.",
  modules: [
    {
      slug: "profit-and-price",
      title: "Profit and price",
      summary: "Contribution, break-even and price elasticity.",
      lessons: [
        {
          slug: "contribution-and-break-even",
          title: "Contribution margin and break-even",
          summary: "Separate variable and fixed costs to see what each sale really contributes.",
          minutes: 14,
          content: {
            objectives: [
              "Distinguish variable and fixed costs",
              "Calculate contribution margin per unit and as a percentage",
              "Calculate a break-even volume and explain its use",
            ],
            explanation: [
              "Variable costs change with volume: materials, packaging, payment fees, delivery per order. Fixed costs do not change with volume in the short term: rent, salaries, software subscriptions.",
              "Contribution margin is price minus variable cost. It is what each unit contributes towards fixed costs and then profit. A product priced at £40 with £25 of variable cost contributes £15 per unit, a 37.5% contribution margin ratio.",
              "Break-even volume is fixed costs divided by contribution per unit. With £120,000 of fixed costs and £15 contribution per unit, you need 8,000 units to break even. Each unit beyond that adds £15 of profit.",
              "Contribution analysis supports decisions such as whether to accept a discounted bulk order, which products to promote, and whether a loss-making product should be dropped. A product with a positive contribution may still help cover fixed costs, even if it looks unprofitable after an allocation of overheads.",
              "Be careful with allocated costs. Overheads allocated by revenue share or headcount can make products look unprofitable when dropping them would not remove those costs.",
            ],
            keyTerms: [
              { term: "Variable cost", definition: "A cost that changes in proportion to volume." },
              { term: "Fixed cost", definition: "A cost that does not change with volume in the short term." },
              { term: "Contribution margin", definition: "Price minus variable cost per unit; what each unit contributes to fixed costs and profit." },
              { term: "Break-even point", definition: "The volume at which total contribution equals fixed costs, so profit is zero." },
            ],
            examples: [
              {
                title: "A bulk order decision",
                note: "A customer offers to buy 2,000 units at £32 instead of £40. Variable cost is £25, and the factory has spare capacity, so fixed costs do not change. Contribution is £7 per unit, £14,000 in total. Financially the order adds profit, provided it does not undercut regular sales at full price.",
              },
            ],
            scenario: {
              title: "Should we drop the slow seller?",
              body: "A product line shows a loss after allocated overheads. The analyst shows it has a 22% contribution margin and that the overheads (warehouse rent and central staff) would remain if it were dropped. Dropping it would reduce profit by about £85,000 a year. The team instead reviews its pricing and delivery costs.",
            },
            mistakes: [
              { mistake: "Treating allocated overheads as if they would disappear with the product.", fix: "Use contribution and identify which costs would actually change." },
              { mistake: "Ignoring variable costs such as payment fees and returns.", fix: "Include every cost that scales with orders." },
              { mistake: "Computing break-even with gross revenue instead of contribution.", fix: "Divide fixed costs by contribution per unit." },
            ],
            practice: [
              {
                title: "Break-even for a new service",
                prompt: "A meal-kit service charges £50 per box. Ingredients cost £22, packaging £4, delivery £6. Fixed monthly costs are £72,000. Calculate contribution per box and monthly break-even boxes.",
                difficulty: "Easy",
                solution: "Contribution = 50 − (22 + 4 + 6) = £18 per box. Break-even = 72,000 / 18 = 4,000 boxes a month.",
                explanation: "Only costs that vary per box reduce contribution; fixed costs are covered by total contribution.",
              },
            ],
            interview: [
              {
                q: "A product is loss-making after overhead allocation. Should the company drop it?",
                a: "Not necessarily. I would check its contribution margin and which costs would actually go away if it were dropped. If contribution is positive and the overheads remain, dropping it would reduce profit. I would also consider strategic effects, such as customers who buy it alongside other products.",
              },
            ],
            summary: [
              "Contribution = price − variable cost.",
              "Break-even volume = fixed costs ÷ contribution per unit.",
              "Base decisions on the costs that actually change.",
            ],
          },
          quiz: [
            mc("Price £40, variable cost £25, fixed costs £120,000. What is the break-even volume?", ["8,000 units", "3,000 units", "4,800 units", "4,000 units"], "Contribution £15; 120,000 / 15 = 8,000.", { type: "output_prediction" }),
            mc("Which is a variable cost for an online shop?", ["Payment processing fees per order", "Office rent", "Annual software licence", "Salaries of the finance team"], "Payment fees scale with orders."),
            tf("A product with positive contribution can still increase total profit even if it shows a loss after overhead allocation.", true, "It covers part of fixed costs that would remain if it were dropped."),
          ],
        },
        {
          slug: "pricing-and-elasticity",
          title: "Pricing analysis and price elasticity",
          summary: "Estimate how demand responds to price and what that means for revenue and profit.",
          minutes: 15,
          content: {
            objectives: [
              "Calculate price elasticity of demand",
              "Predict the revenue effect of a price change from elasticity",
              "Explain the limits of estimating elasticity from historical data",
            ],
            explanation: [
              "Price elasticity of demand measures how much quantity changes when price changes: elasticity = % change in quantity ÷ % change in price. It is usually negative, because higher prices reduce demand.",
              "If the absolute value is above 1, demand is elastic: quantity changes more than price, so raising the price reduces revenue. Below 1, demand is inelastic: raising the price increases revenue. Profit also depends on costs, so a price rise can increase profit even when revenue falls.",
              "Example: price rises 10% and volume falls 15%. Elasticity = −15 / 10 = −1.5 (elastic). Revenue becomes 1.10 × 0.85 = 0.935 of the original, a 6.5% fall.",
              "Estimating elasticity from historical data is hard. Price changes often coincide with promotions, seasons, competitor moves or advertising, which confound the effect. Better evidence comes from controlled price tests (by region or time, where lawful and fair), or from models that control for these factors.",
              "Elasticity differs by product, customer segment and size of change. A small rise may go unnoticed; a large one may trigger switching. Treat a single elasticity number as an approximation for changes close to current prices.",
            ],
            keyTerms: [
              { term: "Price elasticity of demand", definition: "% change in quantity demanded divided by % change in price." },
              { term: "Elastic demand", definition: "Absolute elasticity above 1: quantity is very responsive to price." },
              { term: "Inelastic demand", definition: "Absolute elasticity below 1: quantity is relatively unresponsive to price." },
            ],
            examples: [
              {
                title: "Revenue and profit effect",
                note: "Price £20, variable cost £12, 10,000 units: contribution £80,000. A 5% price rise to £21 with elasticity −1.2 reduces volume by 6% to 9,400 units. Revenue falls from £200,000 to £197,400, but contribution rises to 9,400 × £9 = £84,600.",
              },
            ],
            scenario: {
              title: "The promotion that looked like elasticity",
              body: "Historical data suggest demand for a snack is extremely elastic: every price cut doubled sales. The analyst notices price cuts always coincided with end-of-aisle displays and TV adverts. After controlling for promotions, the estimated elasticity is about −1.3. The pricing team stops assuming that price cuts alone drive volume.",
            },
            mistakes: [
              { mistake: "Estimating elasticity from periods where price changes coincided with promotions.", fix: "Control for promotions, seasonality and other changes, or run a price test." },
              { mistake: "Judging a price change only by revenue.", fix: "Calculate the effect on contribution and profit too." },
              { mistake: "Applying one elasticity to large price changes.", fix: "Use elasticity for small changes and test larger ones." },
            ],
            practice: [
              {
                title: "Price cut",
                prompt: "A subscription costs £10 a month with 50,000 subscribers. Elasticity is estimated at −0.6. What happens to revenue if price falls 10%?",
                difficulty: "Medium",
                solution: "Quantity rises 6% to 53,000. Revenue = £9 × 53,000 = £477,000, compared with £500,000 before: a 4.6% fall.",
                explanation: "Demand is inelastic, so the price cut does not attract enough extra subscribers to offset the lower price.",
              },
            ],
            interview: [
              {
                q: "How would you estimate the effect of a 5% price increase?",
                a: "I would look for an elasticity estimate from past price tests or a model that controls for promotions and seasonality, apply it to estimate volume change, and calculate the effect on revenue and contribution, not just revenue. I would present a range, consider segments separately, and recommend a controlled test if the decision is large.",
              },
            ],
            summary: [
              "Elasticity = % change in quantity ÷ % change in price.",
              "Elastic demand: price rises reduce revenue. Inelastic: they increase it.",
              "Control for confounders and judge changes by profit as well as revenue.",
            ],
          },
          quiz: [
            mc("Price rises 10% and quantity falls 15%. What is the elasticity?", ["−1.5", "−0.67", "−25", "1.5"], "−15% / 10% = −1.5.", { type: "output_prediction" }),
            mc(
              "Demand has elasticity −0.4. What happens to revenue if price rises a little?",
              ["Revenue increases", "Revenue decreases", "Revenue is unchanged", "It cannot be known"],
              "Demand is inelastic, so the price effect outweighs the volume loss.",
            ),
            mc(
              "Why is estimating elasticity from historical sales risky?",
              ["Price changes often coincide with promotions, seasons and competitor moves", "Historical data never include prices", "Elasticity is always −1", "Sales data are always wrong"],
              "Confounders make the raw relationship misleading.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A 5% price rise is forecast to reduce revenue by 1% but increase contribution by 4%. What is the most accurate summary?",
          ["Profit is likely to rise despite slightly lower revenue", "The price rise should be rejected because revenue falls", "Revenue and profit both fall", "The change has no effect"],
          "Contribution, not revenue alone, drives profit.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "customers-and-forecasts",
      title: "Customers and forecasts",
      summary: "Segment customers by behaviour and forecast demand.",
      lessons: [
        {
          slug: "rfm-segmentation",
          title: "RFM customer segmentation",
          summary: "Segment customers by recency, frequency and monetary value.",
          minutes: 14,
          content: {
            objectives: [
              "Calculate recency, frequency and monetary value per customer",
              "Score customers and group them into actionable segments",
              "Link segments to marketing actions",
            ],
            explanation: [
              "RFM segments customers using three behaviours: Recency (how recently they bought), Frequency (how often) and Monetary value (how much they spent), all over a chosen period such as the last 12 months.",
              "Calculate the three values per customer from the orders table, then score each from 1 to 5, often using quintiles so each score holds about 20% of customers. For recency, the most recent buyers get 5. Combine the scores into segments with clear names.",
              "Common segments: Champions (high R, F and M), Loyal (high F), At risk (low R but high F and M in the past), New (high R, low F), and Lapsed (low R and F). The exact rules should reflect your business's purchase cycle.",
              "RFM is simple, transparent and needs only transaction data, which is why it is widely used. Its limits: it describes past behaviour, it ignores margin unless you use profit for M, and it needs adjustment for businesses with long purchase cycles, such as furniture.",
              "A segmentation is only useful if it leads to different actions: win-back offers for At risk, early access for Champions, onboarding for New customers. Measure the effect of each action with a holdout group.",
            ],
            keyTerms: [
              { term: "Recency", definition: "Time since the customer's most recent purchase." },
              { term: "Frequency", definition: "Number of purchases in the period." },
              { term: "Monetary value", definition: "Total spend (or profit) in the period." },
              { term: "Quintile", definition: "One of five equal-sized groups when values are sorted." },
            ],
            syntax: "-- PostgreSQL\nSELECT customer_id,\n       CURRENT_DATE - MAX(order_date)::date AS recency_days,\n       COUNT(DISTINCT order_id)             AS frequency,\n       SUM(net_amount)                      AS monetary,\n       6 - NTILE(5) OVER (ORDER BY CURRENT_DATE - MAX(order_date)::date) AS r_score\nFROM orders\nWHERE order_date >= CURRENT_DATE - INTERVAL '12 months'\nGROUP BY customer_id;",
            syntaxLanguage: "sql",
            examples: [
              {
                title: "An at-risk segment",
                note: "Customers with R score 1 or 2 and F and M scores of 4 or 5 bought often and spent a lot, but not recently. They are 6% of customers and 19% of last year's revenue: a clear priority for a win-back campaign.",
              },
            ],
            scenario: {
              title: "Replacing a blanket discount",
              body: "A retailer emails a 20% discount to every customer each month. The analyst builds RFM segments and proposes different treatment: no discount for Champions, who buy anyway; a personalised win-back offer for At risk customers; and onboarding content for New customers. A holdout test shows similar revenue with 40% less discount cost.",
            },
            mistakes: [
              { mistake: "Scoring recency so that recent buyers get low scores.", fix: "Invert recency: the most recent buyers get the highest score." },
              { mistake: "Creating segments that do not change any action.", fix: "Define each segment with the action it should trigger." },
              { mistake: "Using a 12-month window for products bought every few years.", fix: "Match the window to the purchase cycle." },
            ],
            practice: [
              {
                title: "Name the segment",
                prompt: "Customer A: last bought 8 months ago, 14 orders last year, high spend. Customer B: first order 5 days ago, one order. Customer C: last order 3 days ago, 20 orders, top spend. Name each segment and an action.",
                difficulty: "Easy",
                solution: "A: At risk, send a personalised win-back offer. B: New, send onboarding and a second-purchase incentive. C: Champion, offer early access or loyalty benefits rather than discounts.",
                explanation: "Each segment maps to a different action.",
              },
            ],
            interview: [
              {
                q: "How would you segment customers for a retention campaign?",
                a: "I would start with RFM using transaction data, score recency, frequency and monetary value into quintiles and define segments such as Champions, At risk and New. I would size each segment by customers and revenue, assign an action to each and measure results against a holdout group.",
              },
            ],
            summary: [
              "RFM uses recency, frequency and monetary value.",
              "Score with quintiles and name segments clearly.",
              "Tie each segment to an action and measure it with a holdout.",
            ],
          },
          quiz: [
            mc(
              "A customer bought 15 times last year with high spend, but not in the last 9 months. Which segment fits?",
              ["At risk", "Champion", "New", "Low value"],
              "High past frequency and value with low recency indicates risk of lapse.",
              { type: "scenario" },
            ),
            mc("In RFM scoring, which customers should get the highest recency score?", ["Those who bought most recently", "Those who bought longest ago", "Those with the most orders", "Those with the highest spend"], "Recent buyers are more likely to buy again."),
            tf("A segmentation is only valuable if different segments lead to different actions.", true, "Segments that do not change decisions add little value."),
          ],
        },
        {
          slug: "forecasting-basics",
          title: "Forecasting basics and accuracy",
          summary: "Build simple baseline forecasts and measure their accuracy honestly.",
          minutes: 15,
          content: {
            objectives: [
              "Build naive, seasonal naive and moving-average baseline forecasts",
              "Measure accuracy with MAE, MAPE and WAPE",
              "Evaluate a forecast on data it was not built from",
            ],
            explanation: [
              "Start with simple baselines. A naive forecast says next period equals the last period. A seasonal naive forecast says next period equals the same period last season, for example same week last year. A moving average smooths recent periods. More complex methods, such as exponential smoothing or regression with drivers, must beat these baselines to be worth their complexity.",
              "Look at the series first: trend (long-run direction), seasonality (repeating patterns by week or year), one-off events (promotions, outages) and level shifts (a new store opening). Forecasts should account for each.",
              "Measure accuracy on a holdout period: build the forecast using data up to a cut-off, forecast the following weeks and compare with actuals. Repeat across several cut-offs (backtesting) for a more reliable view.",
              "MAE (mean absolute error) is in the units of the data. MAPE (mean absolute percentage error) averages percentage errors, but is undefined when actuals are zero and overweights small values. WAPE (weighted absolute percentage error) is total absolute error divided by total actuals, which is more stable for products with small or zero sales.",
              "Communicate forecasts as ranges, and record assumptions such as planned promotions and price changes. When the forecast is wrong, review whether the assumptions or the method failed.",
            ],
            keyTerms: [
              { term: "Seasonal naive forecast", definition: "A forecast equal to the value from the same period in the previous season." },
              { term: "Backtesting", definition: "Evaluating a forecasting method on past periods it was not built on." },
              { term: "MAPE", definition: "Mean absolute percentage error: the average of |actual − forecast| ÷ |actual|." },
              { term: "WAPE", definition: "Weighted absolute percentage error: total absolute error ÷ total actuals." },
            ],
            examples: [
              {
                title: "MAPE versus WAPE",
                note: "Two products: A actual 10, forecast 20; B actual 200, forecast 190. MAPE = (100% + 5%) / 2 = 52.5%. WAPE = (10 + 10) / 210 ≈ 9.5%. MAPE is dominated by the small product; WAPE reflects that the total forecast was off by about 10%.",
              },
            ],
            scenario: {
              title: "The model that lost to last year",
              body: "A team built a complex demand model for 500 products. Backtesting shows it is only slightly better than a seasonal naive forecast overall, and worse for new products. The analyst recommends using seasonal naive as the default, the model for stable high-volume products, and adding planned promotions as explicit adjustments.",
            },
            mistakes: [
              { mistake: "Measuring accuracy on the same data used to build the forecast.", fix: "Use a holdout period or backtesting." },
              { mistake: "Using MAPE for products with zero or tiny sales.", fix: "Use WAPE or MAE for low-volume items." },
              { mistake: "Skipping simple baselines.", fix: "Always compare with naive and seasonal naive forecasts." },
            ],
            practice: [
              {
                title: "Seasonal naive",
                prompt: "Weekly sales in weeks 48–50 last year were 1,200, 1,450 and 1,900. This year, weeks 1–47 have run about 10% above last year. Produce a simple forecast for weeks 48–50 this year.",
                difficulty: "Medium",
                solution: "Seasonal naive adjusted for growth: 1,200 × 1.1 = 1,320; 1,450 × 1.1 = 1,595; 1,900 × 1.1 = 2,090.",
                explanation: "Last year's seasonal shape is kept and scaled by the observed year-on-year growth. Note any planned changes, such as a different promotion calendar.",
              },
            ],
            interview: [
              {
                q: "How would you evaluate a forecasting model?",
                a: "I would backtest it on several past periods it was not trained on, compare it with naive and seasonal naive baselines, and use a metric that suits the data, such as WAPE for products with small volumes. I would also check errors by segment and look for bias, meaning consistent over- or under-forecasting.",
              },
            ],
            summary: [
              "Start with naive and seasonal naive baselines.",
              "Evaluate on holdout periods with backtesting.",
              "Choose accuracy metrics carefully: WAPE is more stable than MAPE for small values.",
            ],
          },
          quiz: [
            mc(
              "Actual 10, forecast 20 for product A; actual 200, forecast 190 for product B. What is the WAPE?",
              ["About 9.5%", "52.5%", "5%", "100%"],
              "Total absolute error 20 ÷ total actual 210 ≈ 9.5%.",
              { type: "output_prediction" },
            ),
            mc("What is a seasonal naive forecast for the first week of December?", ["The value from the first week of December last year", "Last week's value", "The average of all weeks", "Zero"], "It repeats the value from the same period in the previous season."),
            tf("Accuracy should be measured on data the forecast was not built from.", true, "Otherwise accuracy is overstated."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Marketing wants to send fewer discounts without losing revenue. Which analysis helps most?",
          ["RFM segmentation with a different action per segment, tested against a holdout", "A pie chart of total revenue", "A single average order value", "Forecasting next year's revenue"],
          "Segments let you target discounts where they change behaviour.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};

/** Advanced business analytics: marketing measurement, basket analysis, scenarios and business cases. */
export const businessAdvanced: CourseSeed = {
  slug: "strategic-analytics",
  title: "Strategic Business Analytics",
  level: "advanced",
  summary: "Attribution and incrementality, market basket analysis, scenario planning and business cases.",
  description:
    "Analyses that shape budgets and strategy: measuring what marketing really adds, finding products bought together, planning under uncertainty with scenarios and sensitivity analysis, and building a business case that a finance team will accept.",
  modules: [
    {
      slug: "marketing-and-customers",
      title: "Marketing and customer analytics",
      summary: "What marketing truly adds, and what customers buy together.",
      lessons: [
        {
          slug: "attribution-and-incrementality",
          title: "Attribution and incrementality",
          summary: "Understand attribution models and why incrementality tests answer a different question.",
          minutes: 16,
          content: {
            objectives: [
              "Compare common attribution models and their biases",
              "Explain incrementality and how lift tests measure it",
              "Calculate incremental return on ad spend",
            ],
            explanation: [
              "Attribution assigns credit for a conversion to the marketing touchpoints that preceded it. Last-click gives all credit to the final touch; first-click to the first; linear splits it evenly; time-decay gives more to recent touches; position-based (often 40/20/40) favours the first and last. Data-driven models use statistical methods to assign credit from observed paths.",
              "Every rule-based model is a convention, not a measurement of cause. Last-click tends to over-credit channels that capture existing demand, such as brand search and retargeting, because they appear just before purchase. Many of those customers would have bought anyway.",
              "Incrementality asks the causal question: how many conversions happened because of the marketing that would not have happened without it? It is measured with experiments: a holdout group that does not see ads (conversion lift tests), or geographic tests where some regions pause or increase spend while comparable regions do not.",
              "Incremental return on ad spend (iROAS) = incremental revenue ÷ ad spend. If test regions spent £50,000 and generated £120,000 more revenue than comparable control regions, iROAS is 2.4. Compare it with platform-reported ROAS, which is often much higher because it counts conversions that would have happened anyway.",
              "Marketing mix modelling (MMM) uses regression on aggregated time series of spend and sales across channels to estimate each channel's contribution, including offline media. It complements experiments; experiments are often used to calibrate it.",
            ],
            keyTerms: [
              { term: "Attribution model", definition: "A rule or model for assigning conversion credit to marketing touchpoints." },
              { term: "Incrementality", definition: "The additional outcomes caused by an action compared with not taking it." },
              { term: "Conversion lift test", definition: "An experiment comparing an exposed group with a randomly held-out group." },
              { term: "iROAS", definition: "Incremental revenue divided by ad spend." },
              { term: "Marketing mix modelling", definition: "A statistical model of aggregated sales and marketing spend over time that estimates channel contributions." },
            ],
            examples: [
              {
                title: "Brand search holdout",
                note: "Last-click credits brand search with £400k revenue on £40k spend (ROAS 10). A geo test pausing brand search ads in matched regions shows most users click the organic result instead; incremental revenue is about £60k, an iROAS of 1.5.",
              },
            ],
            scenario: {
              title: "Reallocating the budget",
              body: "A retailer's last-click report favours retargeting, which shows a ROAS of 12. A four-week holdout test finds its iROAS is 0.8: most retargeted users would have returned anyway. A geo test of upper-funnel video shows iROAS of 2.1. The analyst recommends shifting part of the retargeting budget, with a follow-up test to confirm.",
            },
            mistakes: [
              { mistake: "Treating last-click ROAS as the causal return.", fix: "Measure incrementality with holdout or geo experiments." },
              { mistake: "Comparing channels using different attribution models.", fix: "Use one consistent approach and calibrate with experiments." },
              { mistake: "Running geo tests on regions that do not move together.", fix: "Choose matched regions with parallel pre-test trends." },
            ],
            practice: [
              {
                title: "Calculate iROAS",
                prompt: "A social campaign ran in 10 test regions with £30,000 spend. Test regions' revenue rose £210,000 over the period; comparable control regions rose £165,000 (scaled to the same size). Calculate incremental revenue and iROAS.",
                difficulty: "Medium",
                solution: "Incremental revenue = 210,000 − 165,000 = £45,000. iROAS = 45,000 / 30,000 = 1.5.",
                explanation: "The control regions' change estimates what would have happened without the campaign.",
              },
            ],
            interview: [
              {
                q: "Why might last-click attribution mislead budget decisions?",
                a: "It gives all credit to the final touchpoint, which favours channels that capture existing demand, like brand search and retargeting, and undervalues channels that create demand earlier. It describes paths, not causes. I would use incrementality tests and, at a larger scale, marketing mix modelling to guide budget allocation.",
              },
            ],
            summary: [
              "Attribution models are conventions for assigning credit.",
              "Incrementality measures what marketing causes, using holdout or geo tests.",
              "iROAS = incremental revenue ÷ spend; it is often far below attributed ROAS.",
            ],
          },
          quiz: [
            mc(
              "Test regions spent £50,000 and earned £120,000 more revenue than matched control regions. What is the iROAS?",
              ["2.4", "0.42", "1.7", "120"],
              "120,000 / 50,000 = 2.4.",
              { type: "output_prediction" },
            ),
            mc(
              "Which channel does last-click attribution typically over-credit?",
              ["Brand search and retargeting", "TV advertising", "Podcast sponsorship", "Outdoor billboards"],
              "They often appear just before a purchase that would have happened anyway.",
            ),
            ms(
              "Which methods measure incrementality?",
              [
                ["A randomised holdout (conversion lift) test", true],
                ["A geo experiment with matched control regions", true],
                ["Last-click attribution", false],
                ["Position-based attribution", false],
              ],
              "Experiments compare with a counterfactual; attribution models only assign credit.",
            ),
          ],
        },
        {
          slug: "market-basket-analysis",
          title: "Market basket analysis",
          summary: "Find products bought together with support, confidence and lift.",
          minutes: 14,
          content: {
            objectives: [
              "Calculate support, confidence and lift for a product pair",
              "Interpret lift correctly, including its limits",
              "Turn association rules into merchandising and recommendation actions",
            ],
            explanation: [
              "Market basket analysis looks for products that appear together in transactions more often than chance would suggest. The output is association rules such as {pasta} → {pasta sauce}.",
              "Support is the share of all transactions containing the items: support(A and B) = transactions with both ÷ all transactions. Confidence of A → B is the share of transactions with A that also contain B: support(A and B) ÷ support(A).",
              "Lift compares confidence with B's overall popularity: lift = confidence(A → B) ÷ support(B). Lift of 1 means no association; above 1 means they appear together more than expected; below 1 means less. High confidence alone can mislead: if 80% of baskets contain milk, almost any rule ending in milk has high confidence but lift near 1.",
              "Filter rules by a minimum support, so you are not acting on a handful of baskets, and look for lift well above 1. The Apriori algorithm and FP-Growth find frequent item sets efficiently in large data.",
              "Association is not causation and does not tell you whether a promotion will change behaviour. Use rules to generate ideas (placement, bundles, recommendations), then test them.",
            ],
            keyTerms: [
              { term: "Support", definition: "The share of transactions that contain a given set of items." },
              { term: "Confidence", definition: "For A → B, the share of transactions with A that also contain B." },
              { term: "Lift", definition: "Confidence(A → B) divided by support(B); above 1 indicates positive association." },
            ],
            examples: [
              {
                title: "Bread and butter",
                note: "1,000 transactions: bread in 200, butter in 100, both in 50. Support(both) = 5%. Confidence(bread → butter) = 50 / 200 = 25%. Lift = 0.25 / 0.10 = 2.5: bread buyers are 2.5 times as likely as average to buy butter.",
              },
            ],
            scenario: {
              title: "Cross-sell for an online DIY store",
              body: "Analysis of 2 million orders finds that customers buying paint have a lift of 4.2 for masking tape and 3.1 for brushes, with good support. The team adds a \"you'll also need\" module on paint pages, then runs an A/B test: attach rate for tape rises from 11% to 17%, and average order value increases by £2.40.",
            },
            mistakes: [
              { mistake: "Ranking rules by confidence alone.", fix: "Use lift to remove associations explained by popular items." },
              { mistake: "Acting on rules with tiny support.", fix: "Set a minimum support so rules are based on enough baskets." },
              { mistake: "Assuming a strong rule means a promotion will work.", fix: "Test actions with an experiment." },
            ],
            practice: [
              {
                title: "Compute the metrics",
                prompt: "10,000 baskets: crisps in 2,000, dip in 500, both in 300. Calculate support of both, confidence(crisps → dip) and lift.",
                difficulty: "Medium",
                solution: "Support(both) = 300 / 10,000 = 3%. Confidence = 300 / 2,000 = 15%. Support(dip) = 5%, so lift = 0.15 / 0.05 = 3.",
                explanation: "Crisp buyers are three times as likely as the average basket to contain dip.",
              },
            ],
            interview: [
              {
                q: "What is lift in market basket analysis and why use it?",
                a: "Lift is the confidence of A → B divided by how common B is overall. It shows whether A and B appear together more than chance would predict. I use it because confidence alone favours very popular items; lift above 1 with enough support indicates a meaningful association.",
              },
            ],
            summary: [
              "Support: how common the combination is. Confidence: how often B follows A.",
              "Lift compares with B's baseline popularity; above 1 means positive association.",
              "Use rules for ideas and test the resulting actions.",
            ],
          },
          quiz: [
            mc(
              "1,000 transactions: bread in 200, butter in 100, both in 50. What is the lift of bread → butter?",
              ["2.5", "0.25", "0.5", "5"],
              "Confidence 0.25 ÷ support(butter) 0.10 = 2.5.",
              { type: "output_prediction" },
            ),
            mc(
              "Milk appears in 80% of baskets. A rule {cereal} → {milk} has 82% confidence. What is the most accurate interpretation?",
              ["The association is weak, because lift is only about 1.03", "Cereal strongly drives milk sales", "The rule has very high lift", "Cereal buyers rarely buy milk"],
              "Lift = 0.82 / 0.80 ≈ 1.03, close to no association.",
              { type: "scenario" },
            ),
            tf("A lift below 1 means the items appear together less often than expected by chance.", true, "Lift below 1 indicates a negative association."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A platform reports a ROAS of 15 for retargeting. What should an analyst recommend before increasing the budget?",
          ["Run a holdout test to measure incremental return", "Double the budget immediately", "Switch to first-click attribution", "Remove all other channels"],
          "Reported ROAS includes conversions that would have happened anyway.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "decisions-under-uncertainty",
      title: "Decisions under uncertainty",
      summary: "Scenarios, sensitivity analysis and business cases.",
      lessons: [
        {
          slug: "scenario-planning",
          title: "Scenario planning and sensitivity analysis",
          summary: "Show how results change when assumptions change.",
          minutes: 14,
          content: {
            objectives: [
              "Build base, downside and upside scenarios from explicit assumptions",
              "Run one-way sensitivity analysis and present it as a tornado chart",
              "Identify which assumptions deserve more research",
            ],
            explanation: [
              "Every plan rests on assumptions: volume, price, conversion, cost, timing. A single-number forecast hides them. Scenario planning makes them explicit and shows a range of outcomes.",
              "Build a driver-based model where outputs are calculated from inputs, for example revenue = visitors × conversion × order value. Then define scenarios: base (most likely), downside (realistic bad case) and upside (realistic good case). Each scenario is a coherent set of assumptions, not just base ± 10%.",
              "One-way sensitivity analysis changes one assumption at a time across a plausible range while holding the others at base, and records the effect on the output. Plotting the results as horizontal bars, sorted by size of effect, gives a tornado chart that shows which assumptions matter most.",
              "The biggest bars tell you where to spend effort: research, a pilot or contract terms to reduce that uncertainty. Assumptions with small bars do not need more precision.",
              "Break-even analysis on a key driver answers \"how wrong can we be?\": for example, the conversion rate at which the project stops being profitable. Decision-makers often find this more useful than a probability estimate.",
            ],
            keyTerms: [
              { term: "Driver-based model", definition: "A model where outputs are calculated from explicit input assumptions." },
              { term: "Scenario", definition: "A coherent set of assumptions describing a possible future." },
              { term: "Sensitivity analysis", definition: "Testing how an output changes as one or more inputs change." },
              { term: "Tornado chart", definition: "A horizontal bar chart showing the output range caused by each input, sorted by size." },
            ],
            examples: [
              {
                title: "A tornado for a new product",
                note: "Year-one profit at base: £400k. Varying each assumption over its plausible range: market size £150k to £650k, conversion −£50k to £800k, price £250k to £550k, unit cost £330k to £470k. Conversion has the widest range, so a pilot to measure conversion is the best next step.",
              },
            ],
            scenario: {
              title: "Opening a second warehouse",
              body: "The base case shows a two-year payback for a second warehouse. Sensitivity analysis shows the result is most affected by order growth and delivery cost savings. In the downside scenario, with growth half the base, payback stretches to five years. The board approves a phased lease with a break clause at year three, limiting the downside.",
            },
            mistakes: [
              { mistake: "Presenting a single number without assumptions.", fix: "Show the assumptions and a range of scenarios." },
              { mistake: "Defining scenarios as base ± a fixed percentage.", fix: "Build each scenario from a coherent set of assumptions." },
              { mistake: "Spending effort refining assumptions that barely affect the result.", fix: "Use sensitivity analysis to prioritise." },
            ],
            practice: [
              {
                title: "Find the break-even conversion",
                prompt: "A campaign will drive 200,000 visits. Average order value is £50 with a 30% contribution margin. The campaign costs £60,000. At what conversion rate does it break even?",
                difficulty: "Medium",
                solution: "Contribution per order = £15. Orders needed = 60,000 / 15 = 4,000. Conversion = 4,000 / 200,000 = 2%.",
                explanation: "If the realistic conversion range is well above 2%, the campaign is low risk; if it straddles 2%, it is a close call.",
              },
            ],
            interview: [
              {
                q: "How do you present a forecast with a lot of uncertainty?",
                a: "I build a driver-based model, show base, downside and upside scenarios with their assumptions, and use a tornado chart to show which assumptions matter most. I add a break-even point on the key driver so decision-makers know how wrong we can be before the decision changes.",
              },
            ],
            summary: [
              "Make assumptions explicit in a driver-based model.",
              "Use coherent scenarios and one-way sensitivity analysis.",
              "Focus research on the assumptions with the largest effect.",
            ],
          },
          quiz: [
            mc(
              "In a tornado chart, which assumption should you investigate first?",
              ["The one with the widest bar", "The one at the bottom", "The one with the narrowest bar", "Any, at random"],
              "The widest bar has the most influence on the outcome.",
            ),
            mc(
              "Contribution per order is £15 and a campaign costs £30,000 with 100,000 visits. What conversion rate breaks even?",
              ["2%", "1%", "3%", "15%"],
              "30,000 / 15 = 2,000 orders; 2,000 / 100,000 = 2%.",
              { type: "output_prediction" },
            ),
            tf("A good downside scenario is a coherent set of plausible assumptions, not simply the base case minus 10%.", true, "Scenarios should describe a believable future."),
          ],
        },
        {
          slug: "building-a-business-case",
          title: "Building a business case",
          summary: "Quantify costs, benefits, payback and risk for an investment decision.",
          minutes: 16,
          content: {
            objectives: [
              "Structure a business case with options, costs, benefits and risks",
              "Calculate payback period and net present value",
              "Present a recommendation finance and leadership can evaluate",
            ],
            explanation: [
              "A business case compares options for an investment, including doing nothing, so leadership can decide. It states the problem, the options, the costs and benefits of each, the financial measures, risks and the recommendation.",
              "Count incremental cash flows: the additional revenue, savings and costs caused by the decision compared with the do-nothing baseline. Include one-off costs (implementation, training) and ongoing costs (licences, staff), and avoid counting the same benefit twice.",
              "Payback period is the time until cumulative net cash flow turns positive. It is easy to understand but ignores cash flows after payback and the time value of money.",
              "Net present value (NPV) discounts future cash flows to today's value at the company's required rate of return: NPV = Σ cash flow in year t ÷ (1 + r)^t, minus the initial investment. A positive NPV means the investment earns more than the required return. Finance teams usually provide the discount rate.",
              "Show the scenarios and sensitivities behind the numbers, list the key risks with mitigations, and define how success will be measured after the decision, including who owns benefits tracking.",
            ],
            keyTerms: [
              { term: "Incremental cash flow", definition: "The change in cash flows caused by a decision compared with not making it." },
              { term: "Payback period", definition: "The time until cumulative cash flow from an investment becomes positive." },
              { term: "Net present value (NPV)", definition: "The sum of discounted future cash flows minus the initial investment." },
              { term: "Discount rate", definition: "The required rate of return used to convert future cash flows into today's value." },
            ],
            examples: [
              {
                title: "NPV versus payback",
                note: "Investment £100,000 today, returning £40,000 a year for three years, discount rate 10%. Payback: 2.5 years. Present values: 40,000 / 1.1 = 36,364; 40,000 / 1.21 = 33,058; 40,000 / 1.331 = 30,053; total 99,475. NPV ≈ −£525: it pays back within the period but falls just short of the 10% required return.",
              },
            ],
            scenario: {
              title: "Automating invoice processing",
              body: "Finance proposes software to automate invoice matching. The analyst builds a business case: £180k implementation, £40k a year in licences, and savings of 3.5 full-time roles redeployed to collections work. In the base case NPV over five years is positive and payback is 26 months. The sensitivity analysis shows adoption rate is the key risk, so the recommendation includes a phased rollout with adoption targets.",
            },
            mistakes: [
              { mistake: "Comparing against no baseline.", fix: "Always include a do-nothing or minimum option." },
              { mistake: "Counting total revenue instead of incremental benefit.", fix: "Count only what changes because of the decision." },
              { mistake: "Presenting only the upside.", fix: "Show scenarios, sensitivities and risks with mitigations." },
            ],
            practice: [
              {
                title: "Payback and NPV",
                prompt: "A project costs £50,000 and returns £20,000 a year for 4 years. Using an 8% discount rate, calculate the payback period and approximate NPV.",
                difficulty: "Hard",
                hint: "Discount factors at 8%: 0.926, 0.857, 0.794, 0.735.",
                solution: "Payback = 2.5 years. PV = 20,000 × (0.926 + 0.857 + 0.794 + 0.735) = 20,000 × 3.312 = 66,240. NPV ≈ 66,240 − 50,000 = £16,240.",
                explanation: "Positive NPV at 8% means the project returns more than the required rate.",
              },
            ],
            interview: [
              {
                q: "What goes into a strong business case?",
                a: "The problem and options including doing nothing, incremental costs and benefits over time, financial measures such as payback and NPV using the finance team's discount rate, scenarios and sensitivity analysis, key risks with mitigations, a clear recommendation and how benefits will be tracked after approval.",
              },
            ],
            summary: [
              "Compare options, including doing nothing, using incremental cash flows.",
              "Payback is simple; NPV accounts for the time value of money.",
              "Show scenarios, risks and how benefits will be measured.",
            ],
          },
          quiz: [
            mc(
              "£100,000 is invested and returns £40,000 a year. What is the payback period?",
              ["2.5 years", "2 years", "3 years", "4 years"],
              "After 2 years, £80,000 is recovered; the remaining £20,000 takes half of year 3.",
              { type: "output_prediction" },
            ),
            mc(
              "What does a positive NPV indicate?",
              ["The investment returns more than the required rate of return", "The payback period is under one year", "Revenue will grow", "The project has no risk"],
              "NPV is positive when discounted inflows exceed the investment.",
            ),
            ms(
              "Which belong in a business case?",
              [
                ["A do-nothing baseline", true],
                ["Incremental costs and benefits", true],
                ["Risks and mitigations", true],
                ["Only the most optimistic scenario", false],
              ],
              "A credible case shows the baseline, the increments and the risks.",
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A project has a 2-year payback but a negative NPV over its life. What is the most likely explanation?",
          ["Cash flows stop or shrink soon after payback, so the discounted total does not beat the investment", "NPV must be calculated wrongly", "Payback includes the discount rate", "The project has no costs"],
          "Payback ignores later cash flows and the time value of money; NPV includes both.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
