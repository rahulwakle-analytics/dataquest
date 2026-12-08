import { mc, ms, tf, type CourseSeed, type ModuleSeed } from "../seed-types";

/** Extra module for the existing intermediate course "statistics-for-decisions". */
export const statisticsIntermediateModules: ModuleSeed[] = [
  {
    slug: "distributions-and-regression",
    title: "Distributions and regression",
    summary: "Describe the shape of data and model a simple relationship.",
    lessons: [
      {
        slug: "distributions-and-z-scores",
        title: "Distributions and z-scores",
        summary: "Recognise common shapes of data and measure how unusual a value is.",
        minutes: 14,
        content: {
          objectives: [
            "Describe normal and skewed distributions and what they mean for averages",
            "Apply the 68-95-99.7 rule to normally distributed data",
            "Calculate and interpret a z-score",
          ],
          explanation: [
            "A distribution describes how often each value occurs. Plot it with a histogram before calculating anything: the shape tells you which summary statistics are honest.",
            "The normal distribution is the symmetric bell curve. Many measurements, such as manufacturing tolerances or test scores, are roughly normal. For normal data about 68% of values lie within one standard deviation of the mean, about 95% within two, and about 99.7% within three.",
            "Much business data is right-skewed: most customers spend a little and a few spend a lot. Order values, incomes, session lengths and delivery delays are typical examples. In right-skewed data the mean is pulled above the median by the long tail, so the median usually describes the typical customer better.",
            "A z-score expresses a value as a number of standard deviations from the mean: z = (x − mean) / standard deviation. z = 2 means two standard deviations above average. z-scores let you compare values measured on different scales and flag unusual values, but the 68-95-99.7 percentages only apply when the data are roughly normal.",
            "Two other distributions appear often. The binomial distribution counts successes in a fixed number of yes/no trials, such as conversions out of 1,000 visitors. The Poisson distribution models counts of events in a fixed interval, such as support tickets per hour.",
          ],
          keyTerms: [
            { term: "Normal distribution", definition: "A symmetric, bell-shaped distribution described by its mean and standard deviation." },
            { term: "Right-skewed", definition: "A distribution with a long tail of high values; the mean is usually above the median." },
            { term: "z-score", definition: "The number of standard deviations a value lies from the mean." },
            { term: "Binomial distribution", definition: "The distribution of the number of successes in a fixed number of independent yes/no trials." },
          ],
          examples: [
            {
              title: "Is this week's call volume unusual?",
              note: "A contact centre averages 1,200 calls a week with a standard deviation of 100, and weekly volumes are roughly normal. This week had 1,450 calls: z = (1,450 − 1,200) / 100 = 2.5. Fewer than 5% of normal weeks are more than 2 standard deviations from the mean, so this week deserves a look.",
            },
          ],
          scenario: {
            title: "Average basket value",
            body: "An e-commerce manager reports the average basket value as £84. The analyst plots a histogram and finds that most baskets are £20 to £60, with a small number of corporate orders above £2,000. The median is £41. The team decides to report the median for typical customers and to analyse corporate orders separately.",
          },
          mistakes: [
            { mistake: "Applying the 68-95-99.7 rule to heavily skewed data.", fix: "Plot the data first. For skewed data use percentiles or transform the data before using z-scores." },
            { mistake: "Reporting only the mean for skewed data such as income or order value.", fix: "Report the median as well, and explain the difference." },
          ],
          practice: [
            {
              title: "Compare two results",
              prompt: "A sales rep sold 130 units in a region where the mean is 100 and the standard deviation is 15. Another rep sold 70 units in a region where the mean is 50 and the standard deviation is 8. Who performed better relative to their region?",
              difficulty: "Easy",
              solution: "Rep 1: z = (130 − 100) / 15 = 2.0. Rep 2: z = (70 − 50) / 8 = 2.5. Rep 2 performed further above their regional average.",
              explanation: "z-scores put both results on the same scale, adjusting for each region's typical level and spread.",
            },
          ],
          interview: [
            {
              q: "When would you report the median instead of the mean?",
              a: "When the data are skewed or have outliers, such as income, order value or time to resolve tickets. The median is not pulled by extreme values, so it better describes the typical case. I would usually show both and explain the gap.",
            },
          ],
          summary: [
            "Look at the shape of the data before summarising it.",
            "For normal data, about 68%, 95% and 99.7% of values lie within 1, 2 and 3 standard deviations.",
            "A z-score measures how many standard deviations a value is from the mean.",
          ],
        },
        quiz: [
          mc("A test has mean 100 and standard deviation 15. What is the z-score of a result of 130?", ["2", "1.5", "30", "0.5"], "z = (130 − 100) / 15 = 2.", { type: "output_prediction" }),
          mc(
            "In a right-skewed distribution of order values, how do the mean and median usually compare?",
            ["The mean is higher than the median", "The median is higher than the mean", "They are always equal", "The mean is zero"],
            "The long tail of large orders pulls the mean upwards.",
          ),
          mc(
            "Roughly what share of values in a normal distribution lie within two standard deviations of the mean?",
            ["95%", "68%", "99.7%", "50%"],
            "The 68-95-99.7 rule: about 95% within two standard deviations.",
          ),
          tf("A z-score can be used to compare values measured on different scales.", true, "It converts each value to standard deviations from its own mean."),
        ],
      },
      {
        slug: "simple-linear-regression",
        title: "Simple linear regression",
        summary: "Model how one variable changes with another and read the output.",
        minutes: 15,
        content: {
          objectives: [
            "Interpret the intercept and slope of a regression line",
            "Explain R² and residuals in plain language",
            "Recognise the limits of regression: extrapolation and causation",
          ],
          explanation: [
            "Simple linear regression fits the straight line y = a + b·x that best describes how an outcome y changes with a predictor x. \"Best\" usually means least squares: the line that minimises the sum of squared vertical distances between the points and the line.",
            "The slope b is the expected change in y for a one-unit increase in x. If weekly sales = 2,000 + 4.5 × ad spend (£), each extra £1 of ad spend is associated with £4.50 more sales. The intercept a is the predicted y when x is 0; it is often outside the range of the data and not meaningful on its own.",
            "A residual is the difference between an actual value and the value the line predicts. Plot residuals against x: if they show a curve or a funnel shape, a straight line is not a good model.",
            "R² is the share of the variation in y that the model explains, from 0 to 1. With one predictor, R² equals the square of the correlation coefficient, so r = 0.6 gives R² = 0.36. A low R² does not make the model useless, and a high R² does not prove the relationship is causal.",
            "Do not extrapolate far beyond the data. A line fitted to ad spend between £1,000 and £10,000 says nothing reliable about £100,000, where saturation is likely. And regression on observational data shows association, not cause: both sales and ad spend may rise in December because of the season.",
          ],
          syntax: "Excel:  =SLOPE(sales, spend)   =INTERCEPT(sales, spend)   =RSQ(sales, spend)\nPython: import numpy as np; b, a = np.polyfit(spend, sales, 1)",
          syntaxLanguage: "text",
          keyTerms: [
            { term: "Slope", definition: "The expected change in the outcome for a one-unit increase in the predictor." },
            { term: "Intercept", definition: "The predicted outcome when the predictor equals zero." },
            { term: "Residual", definition: "Actual value minus predicted value." },
            { term: "R²", definition: "The proportion of variation in the outcome explained by the model." },
          ],
          examples: [
            {
              title: "Reading a fitted line",
              note: "A model of delivery time gives minutes = 18 + 2.4 × km. A 10 km delivery is predicted to take 18 + 24 = 42 minutes. Each extra kilometre adds about 2.4 minutes. R² = 0.71 means distance explains about 71% of the variation in delivery times; traffic, weather and order size explain some of the rest.",
            },
          ],
          scenario: {
            title: "Pricing a delivery promise",
            body: "An operations team wants to promise delivery times by distance. The analyst fits a regression of delivery minutes on distance, checks the residual plot, and finds the spread of residuals grows with distance. They set the promise using the prediction plus a buffer that increases with distance, rather than a single fixed margin.",
          },
          mistakes: [
            { mistake: "Reading the slope as proof that x causes y.", fix: "Treat it as an association unless the data come from an experiment or a careful causal design." },
            { mistake: "Predicting far outside the observed range of x.", fix: "Limit predictions to the range of the data, or explain the risk clearly." },
            { mistake: "Skipping the residual plot.", fix: "Always check residuals for curves, funnels and outliers." },
          ],
          practice: [
            {
              title: "Predict and interpret",
              prompt: "A model gives monthly revenue (£) = 12,000 + 35 × number of sales calls. Predict revenue for 200 calls and explain the slope to a sales manager.",
              difficulty: "Easy",
              solution: "12,000 + 35 × 200 = £19,000. Each additional sales call is associated with about £35 more monthly revenue, within the range of calls the model was built on.",
              explanation: "The slope describes an association; whether more calls would cause more revenue needs further evidence, such as an experiment.",
            },
          ],
          interview: [
            {
              q: "Explain R² to a non-technical stakeholder.",
              a: "R² tells us how much of the ups and downs in the outcome our model accounts for. An R² of 0.7 means the factors in the model explain about 70% of the variation; the other 30% comes from things the model does not include. It does not tell us whether the relationship is causal.",
            },
          ],
          summary: [
            "The slope is the expected change in y per unit of x.",
            "R² is the share of variation explained; with one predictor it equals r².",
            "Check residuals, avoid extrapolation and do not confuse association with causation.",
          ],
        },
        quiz: [
          mc("A model gives sales = 2,000 + 4.5 × spend. What are predicted sales when spend is 1,000?", ["6,500", "4,500", "2,004.5", "6,000"], "2,000 + 4.5 × 1,000 = 6,500.", { type: "output_prediction" }),
          mc("The correlation between two variables is 0.6. What is R² for a simple linear regression between them?", ["0.36", "0.6", "0.77", "1.2"], "With one predictor, R² = r² = 0.6² = 0.36.", { type: "output_prediction" }),
          mc(
            "A residual plot shows the points forming a clear U-shaped curve. What does this suggest?",
            ["The relationship is not linear, so a straight line is a poor fit", "The model is perfect", "The sample is too large", "R² must be 1"],
            "A pattern in residuals means the model is missing structure, here curvature.",
            { type: "scenario" },
          ),
          tf("A high R² proves that the predictor causes the outcome.", false, "R² measures fit, not causation."),
        ],
      },
    ],
    chapterQuestions: [
      mc(
        "Delivery delays are heavily right-skewed. Which summary best describes a typical delivery?",
        ["The median delay", "The mean delay", "The maximum delay", "The standard deviation"],
        "The median is robust to the long tail of very late deliveries.",
        { type: "business_case" },
      ),
    ],
  },
];

/** Advanced statistics: experiment design at scale and multivariable models. */
export const statisticsAdvanced: CourseSeed = {
  slug: "statistics-advanced",
  title: "Advanced Statistics for Analysts",
  level: "advanced",
  summary: "Power and sample size, multiple testing, comparing groups, multiple and logistic regression.",
  description:
    "Design experiments that can actually detect the effects you care about, avoid the traps that create false wins, choose the right test for the data you have, and build regression models that control for several factors at once. The focus is on correct interpretation and clear communication rather than formulas.",
  modules: [
    {
      slug: "experimentation-at-scale",
      title: "Experimentation at scale",
      summary: "Sample size, multiple comparisons and choosing the right test.",
      lessons: [
        {
          slug: "sample-size-and-power",
          title: "Sample size and statistical power",
          summary: "Plan an experiment big enough to detect the effect that matters.",
          minutes: 16,
          content: {
            objectives: [
              "Define statistical power, Type I and Type II errors",
              "Estimate the sample size an A/B test needs",
              "Explain how the minimum detectable effect drives test duration",
            ],
            explanation: [
              "Every test can go wrong in two ways. A Type I error (false positive) declares a winner when there is no real difference; its rate is the significance level α, usually 5%. A Type II error (false negative) misses a real effect. Power is the probability of detecting an effect of a given size when it really exists; 80% is a common target.",
              "Sample size depends on four things: α, the desired power, the variability of the metric, and the minimum detectable effect (MDE), the smallest change worth detecting. Smaller effects need far larger samples. Because sample size scales with 1 / MDE², halving the effect you want to detect roughly quadruples the sample size.",
              "A useful approximation for a conversion rate test with α = 0.05 (two-sided) and 80% power is n ≈ 16 × p × (1 − p) / δ² per group, where p is the baseline conversion rate and δ is the absolute change to detect. For p = 10% and δ = 1 percentage point: 16 × 0.1 × 0.9 / 0.01² = 14,400 users per group. Use a proper calculator for the final plan; the approximation is for quick sense checks.",
              "Divide the required sample by your eligible daily traffic to estimate duration, then round up to whole weeks. If the test would need six months, either test a bolder change with a larger expected effect, choose a more sensitive metric, or accept that the question cannot be answered by an experiment right now.",
              "An underpowered test is not a cheaper test: it often ends with an inconclusive result, and when it does find a significant result the estimated effect tends to be exaggerated.",
            ],
            keyTerms: [
              { term: "Type I error", definition: "Concluding there is an effect when there is none (false positive). Its rate is α." },
              { term: "Type II error", definition: "Failing to detect an effect that exists (false negative). Its rate is β." },
              { term: "Power", definition: "The probability of detecting a true effect of a given size; equal to 1 − β." },
              { term: "Minimum detectable effect (MDE)", definition: "The smallest effect the test is designed to detect reliably." },
            ],
            examples: [
              {
                title: "How MDE changes the plan",
                note: "Baseline checkout conversion is 4%. To detect an absolute lift of 1 point (4% → 5%) needs roughly 16 × 0.04 × 0.96 / 0.0001 ≈ 6,100 users per group. To detect 0.5 points needs about four times as many, roughly 24,600 per group.",
              },
            ],
            scenario: {
              title: "Can we test this button?",
              body: "A product manager wants to test a new button colour on a page with 2,000 visitors a week and a 3% conversion rate. The analyst calculates that detecting a realistic 0.3-point lift would need about 52,000 visitors per group, which is roughly a year of traffic. They recommend testing a larger change to the whole checkout instead, where the expected effect is big enough to measure in four weeks.",
            },
            mistakes: [
              { mistake: "Starting a test without a sample size plan.", fix: "Agree the MDE, α and power before launch, and calculate the sample size and duration." },
              { mistake: "Concluding \"no effect\" from an underpowered test.", fix: "Report the result as inconclusive and give the confidence interval." },
              { mistake: "Picking an MDE based on what traffic allows rather than what matters.", fix: "Start from the smallest effect that would change the decision, then check feasibility." },
            ],
            practice: [
              {
                title: "Quick sample size",
                prompt: "Baseline sign-up rate is 20%. Estimate the users needed per group to detect an absolute increase of 2 percentage points with 80% power and α = 0.05, using the rule of thumb.",
                difficulty: "Medium",
                hint: "n ≈ 16 × p × (1 − p) / δ².",
                solution: "16 × 0.2 × 0.8 / 0.02² = 2.56 / 0.0004 = 6,400 users per group.",
                explanation: "With two groups the test needs about 12,800 users in total.",
              },
            ],
            interview: [
              {
                q: "What is statistical power and why does it matter for A/B tests?",
                a: "Power is the probability that the test detects a real effect of the size we care about. Low power means we will often miss real improvements, and the significant results we do get tend to overstate the effect. That is why we size tests in advance from the minimum detectable effect, α and power.",
              },
            ],
            summary: [
              "Power is the chance of detecting a real effect; aim for about 80%.",
              "Sample size grows with 1 / MDE²: smaller effects need much larger tests.",
              "Plan sample size and duration before launch, in whole weeks.",
            ],
          },
          quiz: [
            mc(
              "You halve the minimum detectable effect while keeping α and power the same. Roughly how does the required sample size change?",
              ["It becomes about four times larger", "It doubles", "It halves", "It stays the same"],
              "Sample size scales with 1 / MDE², so halving the MDE multiplies it by about 4.",
            ),
            mc(
              "Using n ≈ 16 × p × (1 − p) / δ², how many users per group are needed for p = 0.10 and δ = 0.01?",
              ["14,400", "1,440", "16,000", "900"],
              "16 × 0.1 × 0.9 / 0.0001 = 14,400.",
              { type: "output_prediction" },
            ),
            mc(
              "Which statement describes a Type II error?",
              ["A real improvement exists but the test fails to detect it", "The test declares a winner that is not real", "The randomisation is broken", "The sample is too large"],
              "A Type II error is a false negative.",
            ),
            tf("An underpowered test that happens to be significant tends to overestimate the size of the effect.", true, "Only large chance fluctuations pass the threshold when power is low, so significant estimates are inflated."),
          ],
        },
        {
          slug: "multiple-testing-and-peeking",
          title: "Multiple testing, peeking and false wins",
          summary: "Understand why many comparisons create false positives and how to control them.",
          minutes: 14,
          content: {
            objectives: [
              "Calculate the chance of at least one false positive across several tests",
              "Apply the Bonferroni correction and describe false discovery rate control",
              "Explain why peeking and post-hoc segment hunting mislead",
            ],
            explanation: [
              "At α = 0.05, each test of a true null hypothesis has a 5% chance of a false positive. Run 10 independent tests and the chance that at least one is falsely significant is 1 − 0.95¹⁰ ≈ 40%. With 20 tests it is about 64%. A report that checks 20 metrics and highlights the one that \"won\" is very likely reporting noise.",
              "The simplest fix is the Bonferroni correction: divide α by the number of tests. With 10 tests, each needs p < 0.005. It is strict and can cost power. Methods that control the false discovery rate (FDR), such as Benjamini-Hochberg, are less strict: they limit the expected share of false positives among the results you call significant, which suits exploratory analysis of many metrics.",
              "Peeking is a form of multiple testing over time. Checking a classical test every day and stopping when p < 0.05 inflates the false positive rate well above 5%. Either fix the sample size and analyse once, or use a method designed for continuous monitoring, such as a sequential test with adjusted boundaries.",
              "Segment hunting is the same problem in another form: slicing results by country, device, age and channel until one segment looks significant. Treat segment findings from an unplanned search as hypotheses for a new test, not as conclusions.",
              "The most practical protection is to write down the primary metric, the analysis and any planned segments before the test starts, and label everything else as exploratory.",
            ],
            keyTerms: [
              { term: "Family-wise error rate", definition: "The probability of at least one false positive across a set of tests." },
              { term: "Bonferroni correction", definition: "Testing each of m hypotheses at α / m to control the family-wise error rate." },
              { term: "False discovery rate (FDR)", definition: "The expected proportion of false positives among results declared significant." },
              { term: "Pre-registration", definition: "Recording the hypothesis, metrics and analysis plan before seeing the data." },
            ],
            examples: [
              {
                title: "Ten metrics, one winner",
                note: "A test report shows 10 metrics. One has p = 0.03, the rest are above 0.2. Under Bonferroni each metric needs p < 0.005, so none is significant. The p = 0.03 result is a lead to retest, not a win.",
              },
            ],
            scenario: {
              title: "The Tuesday mobile users",
              body: "After a flat A/B test, a stakeholder finds that mobile users on Tuesdays in the North region converted 18% better with the variant. The analyst explains that dozens of segments were checked, so some will look significant by chance. They propose a follow-up test targeted at mobile users, with that as the pre-registered primary comparison.",
            },
            mistakes: [
              { mistake: "Reporting the single significant metric from a long list.", fix: "Pre-register a primary metric and correct for multiple comparisons on the rest." },
              { mistake: "Stopping a test the first day it crosses p < 0.05.", fix: "Analyse at the planned sample size, or use a sequential testing method." },
              { mistake: "Treating a segment found after the fact as proven.", fix: "Label it exploratory and confirm it in a new test." },
            ],
            practice: [
              {
                title: "Correct the threshold",
                prompt: "You test 5 independent metrics at α = 0.05. (a) What is the chance of at least one false positive if none truly changed? (b) What per-test threshold does Bonferroni give?",
                difficulty: "Medium",
                solution: "(a) 1 − 0.95⁵ ≈ 0.226, about 23%. (b) 0.05 / 5 = 0.01.",
                explanation: "Even five metrics give almost a one-in-four chance of a false win without correction.",
              },
            ],
            interview: [
              {
                q: "A test shows one significant metric out of fifteen. How do you report it?",
                a: "I would check whether it was the pre-registered primary metric. If not, I would apply a multiple-comparison correction, which it likely would not survive, and present it as an exploratory signal to confirm in a follow-up test rather than a result to act on.",
              },
            ],
            summary: [
              "Many tests at α = 0.05 make at least one false positive likely.",
              "Bonferroni divides α by the number of tests; FDR methods are less strict.",
              "Peeking and segment hunting are multiple testing in disguise; pre-register the plan.",
            ],
          },
          quiz: [
            mc(
              "You run 20 independent tests at α = 0.05 where no real effects exist. What is the approximate chance of at least one false positive?",
              ["64%", "5%", "20%", "100%"],
              "1 − 0.95²⁰ ≈ 0.64.",
              { type: "output_prediction" },
            ),
            mc("With a Bonferroni correction for 10 tests at α = 0.05, what p-value does each test need?", ["Below 0.005", "Below 0.05", "Below 0.5", "Below 0.01"], "0.05 / 10 = 0.005."),
            ms(
              "Which practices inflate the false positive rate?",
              [
                ["Stopping a fixed-sample test as soon as p < 0.05", true],
                ["Checking many segments and reporting the one that is significant", true],
                ["Choosing the primary metric before the test starts", false],
                ["Testing many metrics without correction", true],
              ],
              "Peeking, segment hunting and uncorrected multiple metrics all inflate false positives. Pre-registration protects against them.",
            ),
            tf("Controlling the false discovery rate is generally less strict than the Bonferroni correction.", true, "FDR limits the share of false discoveries rather than the chance of any false positive."),
          ],
        },
        {
          slug: "comparing-groups",
          title: "Choosing the right test: t-tests, chi-square and ANOVA",
          summary: "Match the statistical test to the type of data and question.",
          minutes: 15,
          content: {
            objectives: [
              "Choose between a t-test, chi-square test and ANOVA",
              "Explain when a non-parametric test is a better choice",
              "Interpret what each test does and does not tell you",
            ],
            explanation: [
              "The right test depends on the type of outcome and the number of groups. For a numeric outcome in two groups, such as average order value for control and variant, use a two-sample t-test. Welch's t-test, which does not assume equal variances, is a safe default.",
              "For categorical outcomes, such as converted versus not converted, or plan chosen by region, use a chi-square test of independence on the table of counts. It checks whether the distribution of one category depends on the other. As a rule of thumb, expected counts in each cell should be at least 5; otherwise use Fisher's exact test.",
              "For a numeric outcome across three or more groups, such as satisfaction scores across four stores, use one-way ANOVA. A significant ANOVA says at least one group mean differs, not which. Follow it with a post-hoc test such as Tukey's HSD, which adjusts for multiple comparisons.",
              "t-tests and ANOVA compare means and work well for large samples even when data are not perfectly normal. With small samples of heavily skewed data, or with ranked data, consider a non-parametric test such as Mann-Whitney U (two groups) or Kruskal-Wallis (three or more groups).",
              "Whatever the test, report the effect size and a confidence interval alongside the p-value: \"variant order value was £3.20 higher (95% CI £1.10 to £5.30)\" is a decision-ready statement.",
            ],
            keyTerms: [
              { term: "Welch's t-test", definition: "A test comparing two group means that does not assume equal variances." },
              { term: "Chi-square test of independence", definition: "A test of whether two categorical variables are related, based on a table of counts." },
              { term: "ANOVA", definition: "Analysis of variance; tests whether means differ across three or more groups." },
              { term: "Non-parametric test", definition: "A test that does not assume a particular distribution, often based on ranks." },
            ],
            steps: [
              { title: "What is the outcome?", body: "Numeric (revenue, time, score) or categorical (yes/no, plan type)?" },
              { title: "How many groups?", body: "Two groups or three or more?" },
              { title: "Check the data", body: "Sample size, skew, outliers and expected cell counts." },
              { title: "Report", body: "Effect size, confidence interval and p-value, in business terms." },
            ],
            examples: [
              {
                title: "Matching questions to tests",
                note: "Does average basket value differ between app and web? Welch's t-test. Is churn related to plan type (Basic, Plus, Pro)? Chi-square. Do average handling times differ across four call centres? ANOVA, then Tukey's HSD.",
              },
            ],
            scenario: {
              title: "Which store is different?",
              body: "Customer satisfaction scores are collected at five stores. ANOVA gives p = 0.002, and a manager asks which store to fix. The analyst runs Tukey's HSD and finds only one store is significantly lower than the others, by about 0.6 points on a 10-point scale. They present the gap with its confidence interval and the store's main complaint themes.",
            },
            mistakes: [
              { mistake: "Running many pairwise t-tests instead of ANOVA with a post-hoc test.", fix: "Use ANOVA, then a post-hoc test that adjusts for multiple comparisons." },
              { mistake: "Using a t-test on conversion counts arranged as a category table.", fix: "Use a chi-square test (or a two-proportion z-test for two groups)." },
              { mistake: "Reporting only a p-value.", fix: "Add the effect size and confidence interval." },
            ],
            practice: [
              {
                title: "Pick the test",
                prompt: "For each question, name a suitable test: (a) Did average delivery time differ between two couriers? (b) Is preferred payment method related to age band? (c) Do average sales per rep differ across five regions?",
                difficulty: "Easy",
                solution: "(a) Welch's two-sample t-test. (b) Chi-square test of independence. (c) One-way ANOVA followed by a post-hoc test such as Tukey's HSD.",
                explanation: "Numeric outcome and two groups: t-test. Two categorical variables: chi-square. Numeric outcome and three or more groups: ANOVA.",
              },
            ],
            interview: [
              {
                q: "How would you test whether conversion differs across four landing pages?",
                a: "Conversion is categorical, so I would build a 4 × 2 table of converted and not converted counts and run a chi-square test of independence. If it is significant, I would compare pages pairwise with a correction for multiple comparisons and report the conversion rates with confidence intervals.",
              },
            ],
            summary: [
              "Numeric outcome, two groups: t-test. Categorical outcome: chi-square. Three or more group means: ANOVA.",
              "ANOVA says a difference exists; post-hoc tests say where.",
              "Consider non-parametric tests for small, skewed samples, and always report effect sizes.",
            ],
          },
          quiz: [
            mc(
              "You want to know whether plan type (Basic, Plus, Pro) is related to whether customers churn. Which test fits?",
              ["Chi-square test of independence", "Two-sample t-test", "One-way ANOVA", "Simple linear regression"],
              "Both variables are categorical, so a chi-square test on the counts is appropriate.",
              { type: "scenario" },
            ),
            mc(
              "A one-way ANOVA across four stores gives p = 0.01. What can you conclude?",
              ["At least one store's mean differs from the others", "All four stores differ from each other", "Store 1 is the best", "The data are normally distributed"],
              "ANOVA detects that some difference exists; a post-hoc test identifies which groups differ.",
            ),
            mc(
              "You have 12 heavily skewed observations per group and want to compare two groups. Which test is a reasonable choice?",
              ["Mann-Whitney U test", "Chi-square test", "ANOVA", "Pearson correlation"],
              "A rank-based non-parametric test is robust to skew in small samples.",
            ),
            tf("Running ten pairwise t-tests between five groups without adjustment increases the risk of false positives.", true, "Each test adds a chance of a false positive; use ANOVA and a corrected post-hoc test."),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "A team wants to detect a 0.2-point lift on a 2% conversion rate with 5,000 visitors a week. What should the analyst do first?",
          ["Estimate the sample size and duration, and discuss a larger change if it is infeasible", "Launch and check results daily", "Test 20 metrics to improve the chance of a win", "Run the test for one day"],
          "Feasibility depends on sample size; a tiny MDE on low traffic may need years.",
          { type: "business_case" },
        ),
      ],
    },
    {
      slug: "modelling-relationships",
      title: "Modelling relationships",
      summary: "Multiple and logistic regression for business questions.",
      lessons: [
        {
          slug: "multiple-regression",
          title: "Multiple regression",
          summary: "Estimate the effect of one factor while accounting for others.",
          minutes: 17,
          content: {
            objectives: [
              "Interpret coefficients in a multiple regression \"holding other variables constant\"",
              "Use dummy variables for categories",
              "Recognise omitted variable bias, multicollinearity and overfitting",
            ],
            explanation: [
              "Multiple regression models an outcome using several predictors at once: y = b₀ + b₁x₁ + b₂x₂ + ... Each coefficient is the expected change in y for a one-unit increase in that predictor, holding the other predictors in the model constant. That is its main advantage over comparing simple averages.",
              "Categorical predictors, such as region, are included as dummy (0/1) variables. With k categories you include k − 1 dummies; the omitted category is the baseline, and each dummy's coefficient is the difference from that baseline.",
              "Omitted variable bias occurs when a factor that affects the outcome and is related to a predictor is left out. Its effect is wrongly attributed to the predictors you included. If larger stores both run more promotions and sell more, a model without store size will overstate the effect of promotions.",
              "Multicollinearity means predictors are strongly correlated with each other, such as floor area and number of staff. The model can still predict well, but individual coefficients become unstable, with large standard errors and sometimes surprising signs. The variance inflation factor (VIF) helps detect it.",
              "Adding predictors always increases R² on the training data, even if they are noise. Adjusted R² penalises extra predictors, and checking performance on data not used to fit the model shows whether it generalises. Prefer a smaller model you can explain over a larger one that only fits the past.",
            ],
            syntax: "Python (statsmodels):\nimport statsmodels.formula.api as smf\nmodel = smf.ols(\"sales ~ promo_spend + store_size + C(region)\", data=df).fit()\nprint(model.summary())",
            syntaxLanguage: "python",
            keyTerms: [
              { term: "Coefficient", definition: "The expected change in the outcome for a one-unit increase in a predictor, holding the other predictors constant." },
              { term: "Dummy variable", definition: "A 0/1 variable representing membership of a category." },
              { term: "Omitted variable bias", definition: "Distortion of coefficients caused by leaving out a relevant variable that is related to included predictors." },
              { term: "Multicollinearity", definition: "Strong correlation among predictors that makes individual coefficients unstable." },
              { term: "Adjusted R²", definition: "R² adjusted for the number of predictors, so it does not rise automatically when predictors are added." },
            ],
            examples: [
              {
                title: "Reading coefficients",
                note: "sales = 5,000 + 3.1 × promo_spend + 12 × store_size_m² − 800 × [region = North]. Holding store size and region constant, each £1 of promotion is associated with £3.10 more sales. A North store is expected to sell £800 less than a store of the same size and promo spend in the baseline region.",
              },
            ],
            scenario: {
              title: "Do promotions really work?",
              body: "A simple comparison shows stores with promotions sell 40% more. The analyst fits a multiple regression with promotion spend, store size, region and season. The promotion coefficient falls to a 9% effect, because larger stores in busy seasons were the ones running promotions. The marketing budget discussion now starts from the more realistic estimate.",
            },
            mistakes: [
              { mistake: "Interpreting a coefficient without the \"other variables held constant\" qualifier.", fix: "State what the model controls for, and what it does not." },
              { mistake: "Including a dummy for every category plus an intercept.", fix: "Use k − 1 dummies; the omitted category is the baseline." },
              { mistake: "Adding predictors until R² is high.", fix: "Use adjusted R² and validate on held-out data." },
            ],
            practice: [
              {
                title: "Explain the coefficient",
                prompt: "A model of house price (£) gives: price = 40,000 + 2,500 × size_m² + 15,000 × has_garden − 1,200 × distance_km. Explain the has_garden coefficient to an estate agent.",
                difficulty: "Medium",
                solution: "Comparing homes of the same size and distance from the centre, those with a garden are priced about £15,000 higher on average.",
                explanation: "The coefficient is a difference holding the other predictors constant, not the raw difference between homes with and without gardens.",
              },
            ],
            interview: [
              {
                q: "What does \"holding other variables constant\" mean in a regression?",
                a: "Each coefficient estimates how the outcome changes with that predictor when the other predictors in the model stay the same. It separates the predictor's association from the others in the model, but it cannot adjust for variables that are not included, which is why omitted variables can still bias the result.",
              },
            ],
            summary: [
              "Each coefficient is an effect holding the other predictors constant.",
              "Use k − 1 dummy variables for a category with k levels.",
              "Watch for omitted variables, multicollinearity and overfitting.",
            ],
          },
          quiz: [
            mc(
              "Region has four categories (North, South, East, West) and the model includes an intercept. How many region dummy variables should it include?",
              ["3", "4", "1", "2"],
              "k − 1 = 3 dummies; the remaining region is the baseline.",
            ),
            mc(
              "Large stores both run more promotions and have higher sales. A model of sales on promotion spend omits store size. What is the likely effect?",
              ["The promotion coefficient is overstated", "The promotion coefficient is unaffected", "The promotion coefficient becomes zero", "R² becomes negative"],
              "Store size's effect is wrongly attributed to promotions: omitted variable bias.",
              { type: "scenario" },
            ),
            ms(
              "Which are signs of multicollinearity?",
              [
                ["Coefficients change a lot when a correlated predictor is added or removed", true],
                ["Large standard errors on individual coefficients despite a good overall fit", true],
                ["High variance inflation factors (VIF)", true],
                ["A residual plot with no pattern", false],
              ],
              "Multicollinearity destabilises individual coefficients; a patternless residual plot is a good sign, not a symptom.",
            ),
            tf("Adding a predictor made of random noise can still increase R² on the training data.", true, "R² never decreases when predictors are added; adjusted R² and validation guard against this."),
          ],
        },
        {
          slug: "logistic-regression",
          title: "Logistic regression for yes/no outcomes",
          summary: "Model the probability of churn, conversion or default and interpret odds ratios.",
          minutes: 16,
          content: {
            objectives: [
              "Explain why logistic regression is used for binary outcomes",
              "Convert between probability and odds, and interpret odds ratios",
              "Evaluate a classifier with a confusion matrix, precision and recall",
            ],
            explanation: [
              "When the outcome is yes or no, such as churned or stayed, linear regression can predict impossible probabilities below 0 or above 1. Logistic regression models the log-odds of the outcome as a linear function of the predictors, so predictions always fall between 0 and 1.",
              "Odds are p / (1 − p). A probability of 0.75 is odds of 3 (3 to 1). In logistic regression, e raised to a coefficient is an odds ratio: the multiplicative change in the odds for a one-unit increase in the predictor, holding the others constant. A coefficient of 0.693 gives an odds ratio of about 2, meaning the odds double. An odds ratio below 1 means lower odds.",
              "Odds ratios are not the same as changes in probability. Doubling the odds moves a 10% probability to about 18%, but a 50% probability to about 67%. When presenting to stakeholders, translate the model into predicted probabilities for realistic customers.",
              "To turn probabilities into decisions you pick a threshold, for example contact customers with a churn probability above 0.3. The confusion matrix counts true positives, false positives, true negatives and false negatives at that threshold. Precision is the share of flagged customers who really churn; recall is the share of churners you flagged. Raising the threshold usually increases precision and lowers recall.",
              "The best threshold is a business decision based on costs: if a retention call costs £5 and a lost customer costs £300, it is worth accepting many false positives to catch more churners. AUC summarises ranking quality across all thresholds, but does not choose the threshold for you.",
            ],
            keyTerms: [
              { term: "Odds", definition: "p / (1 − p): the probability of an event divided by the probability it does not happen." },
              { term: "Odds ratio", definition: "The factor by which the odds change for a one-unit increase in a predictor; e raised to the coefficient." },
              { term: "Precision", definition: "Of the cases predicted positive, the share that are actually positive." },
              { term: "Recall", definition: "Of the actual positive cases, the share the model predicted positive." },
              { term: "AUC", definition: "Area under the ROC curve: the probability the model ranks a random positive above a random negative." },
            ],
            examples: [
              {
                title: "From odds ratio to a stakeholder sentence",
                note: "In a churn model, the coefficient for \"had a support complaint in the last 30 days\" is 0.9. e^0.9 ≈ 2.46, so complaining customers have about 2.5 times the odds of churning, holding tenure and plan constant. For a typical customer with an 8% baseline churn probability, that is roughly 18%.",
              },
            ],
            scenario: {
              title: "Who should the retention team call?",
              body: "A subscription business has capacity for 2,000 retention calls a month. The analyst trains a logistic regression on tenure, usage trend, complaints and plan, checks it on a held-out month, then ranks customers by predicted churn probability. Calling the top 2,000 catches 41% of next month's churners, compared with 9% for a random selection of the same size.",
            },
            mistakes: [
              { mistake: "Describing an odds ratio of 2 as \"twice as likely\".", fix: "Say \"twice the odds\", and translate to probabilities for realistic cases." },
              { mistake: "Using accuracy alone on imbalanced data.", fix: "If 95% of customers stay, predicting \"stay\" for everyone is 95% accurate and useless. Use precision, recall and AUC." },
              { mistake: "Using the default 0.5 threshold without thinking.", fix: "Choose the threshold from the costs of false positives and false negatives." },
            ],
            practice: [
              {
                title: "Precision and recall",
                prompt: "A churn model flags 200 customers. 80 of them churn. Altogether 160 customers churned that month. Calculate precision and recall.",
                difficulty: "Medium",
                solution: "Precision = 80 / 200 = 40%. Recall = 80 / 160 = 50%.",
                explanation: "Precision uses the flagged customers as the denominator; recall uses all actual churners.",
              },
            ],
            interview: [
              {
                q: "Your churn model has 96% accuracy. Is it good?",
                a: "Not necessarily. If only 4% of customers churn, predicting that nobody churns also gives 96% accuracy. I would look at precision and recall for the churn class, AUC, and whether the model's top-ranked customers capture a large share of churners compared with a random selection.",
              },
            ],
            summary: [
              "Logistic regression models the log-odds of a yes/no outcome.",
              "e^coefficient is an odds ratio; translate it into probabilities for stakeholders.",
              "Choose thresholds from business costs and evaluate with precision, recall and AUC.",
            ],
          },
          quiz: [
            mc("What are the odds for an event with probability 0.75?", ["3", "0.75", "1.33", "0.25"], "Odds = 0.75 / 0.25 = 3.", { type: "output_prediction" }),
            mc(
              "A logistic regression coefficient is 0.693. What does it mean?",
              ["A one-unit increase roughly doubles the odds of the outcome", "The probability increases by 0.693", "The probability doubles", "The outcome is 69.3% likely"],
              "e^0.693 ≈ 2, an odds ratio of about 2.",
              { type: "code_interpretation" },
            ),
            mc(
              "A model flags 100 customers as likely to churn; 30 actually churn. In total 60 customers churned. What is the recall?",
              ["50%", "30%", "60%", "70%"],
              "Recall = 30 caught / 60 actual churners = 50%. Precision would be 30%.",
              { type: "output_prediction" },
            ),
            mc(
              "A retention call costs £5 and a lost customer costs £300. How should this affect the churn threshold?",
              ["Use a lower threshold to catch more churners, accepting more false positives", "Use a higher threshold to avoid any wasted calls", "Always use 0.5", "Thresholds do not depend on costs"],
              "False negatives are far more expensive than false positives, so favour recall.",
              { type: "business_case" },
            ),
          ],
        },
      ],
      chapterQuestions: [
        mc(
          "Which model fits the question \"what drives the probability that a loan applicant defaults?\"",
          ["Logistic regression", "Simple linear regression on the default flag", "One-way ANOVA", "Chi-square test only"],
          "Default is a yes/no outcome; logistic regression models its probability using several predictors.",
          { type: "business_case" },
        ),
      ],
    },
  ],
};
