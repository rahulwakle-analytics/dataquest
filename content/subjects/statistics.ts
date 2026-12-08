import { mc, tf, type CourseSeed } from "../seed-types";

export const statistics: CourseSeed[] = [
  {
    slug: "statistics-essentials",
    title: "Statistics Essentials",
    level: "beginner",
    summary: "Summarise data honestly and understand variation, distributions and sampling.",
    description:
      "The statistics an analyst uses every week: averages and when they mislead, spread, distributions, correlation and the basics of sampling. Every concept is shown with a business example and the spreadsheet or SQL function that computes it.",
    modules: [
      {
        slug: "describing-data",
        title: "Describing data",
        summary: "Centre, spread and shape.",
        lessons: [
          {
            slug: "mean-median-mode",
            title: "Mean, median and mode",
            summary: "Three ways to describe a typical value, and when each one misleads.",
            minutes: 10,
            content: {
              objectives: ["Calculate the mean, median and mode", "Explain how outliers affect the mean", "Choose the right measure of centre for skewed data"],
              explanation: [
                "The mean is the sum of the values divided by how many there are. The median is the middle value once the values are sorted (or the average of the two middle values when the count is even). The mode is the most frequent value.",
                "The mean uses every value, which makes it sensitive to outliers. If nine employees earn 40,000 and one earns 400,000, the mean salary is 76,000, which describes nobody. The median, 40,000, is a better summary of the typical employee.",
                "Use the median for skewed data such as income, house prices or order values. Use the mean when values are roughly symmetric, or when the total matters (mean × count = total). Use the mode for categories, such as the most common payment method.",
              ],
              keyTerms: [
                { term: "Mean", definition: "Sum of values divided by the number of values." },
                { term: "Median", definition: "The middle value of the sorted data." },
                { term: "Mode", definition: "The most frequent value." },
                { term: "Skew", definition: "When a distribution has a long tail on one side, pulling the mean towards it." },
              ],
              syntax: "=AVERAGE(B2:B101)\n=MEDIAN(B2:B101)\n=MODE.SNGL(B2:B101)",
              syntaxLanguage: "excel",
              examples: [{ title: "Order values", code: "Orders: 20, 22, 25, 25, 30, 210\nMean   = 332 ÷ 6 ≈ 55.3\nMedian = (25 + 25) ÷ 2 = 25\nMode   = 25", note: "One large order more than doubles the mean, while the median stays at 25." }],
              mistakes: [
                { mistake: "Reporting the mean of highly skewed data as \"typical\".", fix: "Report the median, or both, and say which one you used." },
                { mistake: "Averaging averages from groups of different sizes.", fix: "Recompute from the raw data or weight each group by its size." },
              ],
              summary: ["Mean uses every value and is pulled by outliers.", "Median is robust for skewed data.", "Mode suits categorical data."],
            },
            quiz: [
              mc("What is the median of 3, 8, 5, 12, 2?", ["5", "6", "8", "3"], "Sorted: 2, 3, 5, 8, 12. The middle value is 5. (6 is the mean: 30 ÷ 5.)", { type: "output_prediction" }),
              mc(
                "House prices in a town are heavily right-skewed by a few mansions. Which measure best describes a typical house?",
                ["Median", "Mean", "Maximum", "Sum"],
                "The median is not pulled up by a few extreme values, so it better represents a typical house.",
                { type: "scenario" },
              ),
              tf("Adding one very large value to a dataset changes the mean more than the median.", true, "The mean uses every value's size; the median only depends on the order of values, so it moves at most one position."),
            ],
          },
          {
            slug: "spread-and-variation",
            title: "Spread: range, IQR and standard deviation",
            summary: "Measure how much values vary around the centre.",
            minutes: 12,
            content: {
              objectives: ["Calculate range and interquartile range", "Interpret standard deviation", "Explain why two datasets with the same mean can behave differently"],
              explanation: [
                "Two stores can both average 100 sales a day, one selling between 95 and 105, the other between 20 and 180. The average is the same, but planning stock for the second store is much harder. Spread measures that difference.",
                "The range is maximum minus minimum, simple but driven entirely by the two most extreme values. The interquartile range (IQR) is the third quartile minus the first, the spread of the middle 50% of values, so it ignores outliers.",
                "The standard deviation measures the typical distance of values from the mean. For roughly bell-shaped data, about 68% of values fall within one standard deviation of the mean and about 95% within two. Use STDEV.S in Excel when your data is a sample and STDEV.P when it is the whole population.",
              ],
              keyTerms: [
                { term: "Range", definition: "Maximum minus minimum." },
                { term: "Quartiles", definition: "Values that split sorted data into four equal parts (Q1, median, Q3)." },
                { term: "IQR", definition: "Q3 minus Q1: the spread of the middle half of the data." },
                { term: "Standard deviation", definition: "The typical distance of values from the mean, in the same units as the data." },
              ],
              syntax: "=MAX(B2:B101)-MIN(B2:B101)\n=QUARTILE.INC(B2:B101,3)-QUARTILE.INC(B2:B101,1)\n=STDEV.S(B2:B101)",
              syntaxLanguage: "excel",
              scenario: {
                title: "Delivery times",
                body: "Two couriers both average 3 days. Courier A has a standard deviation of 0.5 days, courier B of 2 days. For a promise of \"delivered within 5 days\", courier A almost always meets it, while courier B often misses it. The averages alone would have hidden this.",
              },
              mistakes: [
                { mistake: "Comparing groups on averages alone.", fix: "Report a spread measure alongside every average." },
                { mistake: "Using the range on data with outliers.", fix: "Use the IQR, which ignores the extremes." },
              ],
              summary: ["Same mean does not mean same behaviour.", "IQR is robust; range is not.", "Standard deviation is the typical distance from the mean."],
            },
            quiz: [
              mc("What is the range of 4, 9, 2, 15, 7?", ["13", "11", "15", "7"], "Range = max − min = 15 − 2 = 13.", { type: "output_prediction" }),
              mc(
                "Which measure of spread is least affected by a single extreme value?",
                ["Interquartile range", "Range", "Standard deviation", "Maximum"],
                "The IQR only uses the middle 50% of values, so extremes do not change it.",
              ),
              tf(
                "For roughly bell-shaped data, about 95% of values lie within two standard deviations of the mean.",
                true,
                "This is the empirical (68-95-99.7) rule for approximately normal distributions.",
              ),
            ],
          },
        ],
      },
      {
        slug: "relationships-and-samples",
        title: "Relationships and samples",
        summary: "Correlation, causation and drawing conclusions from samples.",
        lessons: [
          {
            slug: "correlation-vs-causation",
            title: "Correlation is not causation",
            summary: "Measure how two variables move together, and avoid the classic trap.",
            minutes: 11,
            content: {
              objectives: ["Interpret a correlation coefficient", "Explain why correlation does not prove causation", "Identify possible confounding variables"],
              explanation: [
                "Correlation measures how strongly two numeric variables move together in a straight-line pattern. The Pearson correlation coefficient r ranges from −1 (perfect negative) through 0 (no linear relationship) to +1 (perfect positive).",
                "A strong correlation does not mean one variable causes the other. Ice cream sales and sunburn cases rise together because both are driven by hot weather, a confounding variable. The relationship can also run the other way, or be a coincidence in a small sample.",
                "To argue for causation you need more than a correlation: a controlled experiment such as an A/B test, or a careful design that rules out confounders. As an analyst, describe correlations as associations and say what else could explain them.",
              ],
              keyTerms: [
                { term: "Correlation coefficient (r)", definition: "A number from −1 to +1 measuring the strength and direction of a linear relationship." },
                { term: "Confounder", definition: "A third variable that influences both variables being compared." },
                { term: "Causation", definition: "When a change in one variable directly produces a change in another." },
              ],
              syntax: "=CORREL(B2:B101, C2:C101)",
              syntaxLanguage: "excel",
              scenario: {
                title: "Do discounts cause loyalty?",
                body: "Customers who used more discount codes also placed more orders (r = 0.6). Before claiming discounts create loyalty, the analyst notes a confounder: frequent shoppers simply have more chances to use codes. A controlled test, offering codes to a random half of new customers, would answer the causal question.",
              },
              mistakes: [
                { mistake: "Writing \"X drives Y\" based on a correlation.", fix: "Write \"X is associated with Y\" and list plausible confounders." },
                { mistake: "Assuming r = 0 means no relationship at all.", fix: "r only measures straight-line relationships. Always plot the data." },
              ],
              summary: ["r runs from −1 to +1 and measures linear association.", "Confounders can create correlations without causation.", "Experiments are the strongest evidence of cause."],
            },
            quiz: [
              mc(
                "Which correlation coefficient shows the strongest relationship?",
                ["−0.85", "0.40", "0.05", "0.70"],
                "Strength depends on distance from zero. −0.85 is the strongest; the sign only shows direction.",
              ),
              mc(
                "Cities with more fire stations report more fires. What is the most likely explanation?",
                ["A confounder: larger cities have both more stations and more fires", "Fire stations cause fires", "The correlation must be negative", "It proves fires cause stations to be built"],
                "City size drives both variables. This is a classic confounding example.",
                { type: "scenario" },
              ),
              tf("A correlation of 0 means the two variables cannot be related in any way.", false, "Pearson's r only captures linear relationships. A strong curved relationship can have r close to 0."),
            ],
          },
          {
            slug: "samples-and-confidence",
            title: "Samples, margins of error and confidence",
            summary: "Why results from a sample come with uncertainty, and how to report it.",
            minutes: 12,
            content: {
              objectives: ["Distinguish a population from a sample", "Explain sampling bias", "Interpret a confidence interval in plain language"],
              explanation: [
                "A population is everyone you want to draw conclusions about; a sample is the subset you actually measured. Surveys, A/B tests and quality checks all use samples because measuring everyone is too slow or expensive.",
                "A sample is only useful if it represents the population. A customer survey sent only to people who opted in to marketing emails will over-represent engaged customers. That is sampling bias, and a larger sample does not fix it.",
                "Results from a random sample vary from sample to sample. A 95% confidence interval gives a range of plausible values for the population figure. \"Satisfaction is 72% ± 3 points (95% CI)\" means that the method used would capture the true value in about 95% of repeated samples. Larger random samples give narrower intervals.",
              ],
              keyTerms: [
                { term: "Population", definition: "The whole group you want to understand." },
                { term: "Sample", definition: "The subset you actually measured." },
                { term: "Sampling bias", definition: "When the way a sample is chosen makes it unrepresentative." },
                { term: "Confidence interval", definition: "A range of plausible values for a population figure, given the sample." },
              ],
              mistakes: [
                { mistake: "Believing a huge but biased sample.", fix: "Check how the sample was chosen before looking at its size." },
                { mistake: "Reporting a sample estimate as an exact fact.", fix: "Report the margin of error or confidence interval alongside the estimate." },
              ],
              interview: [{ q: "What does a 95% confidence interval mean?", a: "If we repeated the sampling many times and built an interval each time, about 95% of those intervals would contain the true population value. It expresses the uncertainty from sampling, not from bias." }],
              summary: ["Samples stand in for populations.", "Bias is about how a sample is chosen, not its size.", "Report estimates with their uncertainty."],
            },
            quiz: [
              mc(
                "A gym surveys members who visit on Monday mornings about overall satisfaction. What is the main problem?",
                ["Sampling bias: Monday-morning visitors may not represent all members", "The sample is too random", "Surveys cannot measure satisfaction", "There is no problem"],
                "The sample over-represents one type of member, so its results may not generalise.",
                { type: "scenario" },
              ),
              tf("Doubling the size of a biased sample removes the bias.", false, "Bias comes from how the sample is chosen. A larger biased sample gives a more precise wrong answer."),
              mc(
                "With everything else unchanged, what happens to a confidence interval when the random sample gets larger?",
                ["It gets narrower", "It gets wider", "It stays the same", "It disappears"],
                "More data reduces sampling uncertainty, so the interval narrows.",
              ),
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "statistics-for-decisions",
    title: "Statistics for Decisions",
    level: "intermediate",
    summary: "Hypothesis tests and A/B testing for business decisions.",
    description: "Move from describing data to testing claims: null and alternative hypotheses, p-values, statistical versus practical significance, and running a trustworthy A/B test.",
    modules: [
      {
        slug: "testing-ideas",
        title: "Testing ideas",
        summary: "Hypothesis tests and experiments.",
        lessons: [
          {
            slug: "hypothesis-testing",
            title: "Hypothesis tests and p-values",
            summary: "Decide whether a difference is likely to be more than chance.",
            minutes: 14,
            content: {
              objectives: ["State null and alternative hypotheses", "Interpret a p-value correctly", "Distinguish statistical from practical significance"],
              explanation: [
                "A hypothesis test starts with a null hypothesis (H₀), usually \"there is no difference\", and an alternative (H₁), \"there is a difference\". You then ask how surprising the observed data would be if H₀ were true.",
                "The p-value is the probability of seeing a result at least as extreme as the one observed, assuming H₀ is true. A small p-value (commonly below 0.05) suggests the data are unlikely under H₀, so you reject it. A p-value is not the probability that H₀ is true.",
                "Statistically significant does not mean important. With millions of users, a 0.01% lift can be significant yet worthless. Always report the size of the effect and its confidence interval, then judge whether it matters for the business.",
              ],
              keyTerms: [
                { term: "Null hypothesis (H₀)", definition: "The default assumption of no effect or no difference." },
                { term: "p-value", definition: "The probability of data at least this extreme if H₀ were true." },
                { term: "Significance level (α)", definition: "The threshold, often 0.05, below which you reject H₀." },
                { term: "Effect size", definition: "How large the difference is, in business terms." },
              ],
              mistakes: [
                { mistake: "Saying \"p = 0.03 means a 97% chance the change works\".", fix: "Say the result would be unlikely if there were truly no difference." },
                { mistake: "Treating p = 0.06 as proof of no effect.", fix: "Not significant means the data are inconclusive, not that the effect is zero." },
              ],
              summary: ["Start from H₀ and ask how surprising the data are.", "Small p-values are evidence against H₀.", "Always pair significance with effect size."],
            },
            quiz: [
              mc(
                "Which is the correct interpretation of p = 0.02?",
                [
                  "If there were no real difference, a result this extreme would happen about 2% of the time",
                  "There is a 2% chance the null hypothesis is true",
                  "There is a 98% chance the new design is better",
                  "The effect is 2% large",
                ],
                "A p-value is computed assuming H₀ is true; it is not the probability that H₀ is true.",
              ),
              mc(
                "A test on 5 million users finds a statistically significant 0.02% increase in conversion. What should the analyst conclude?",
                ["The effect is real but may be too small to matter; weigh it against the cost of the change", "Roll out immediately because it is significant", "The test is invalid", "The p-value must be wrong"],
                "Large samples make tiny effects significant. Practical significance is a business judgement.",
                { type: "business_case" },
              ),
              tf("A non-significant result proves there is no effect.", false, "It means the data did not provide strong enough evidence; the effect may exist but be too small to detect with this sample."),
            ],
          },
          {
            slug: "ab-testing",
            title: "Running a trustworthy A/B test",
            summary: "Design, run and read an experiment without fooling yourself.",
            minutes: 13,
            content: {
              objectives: ["Design an A/B test with one primary metric", "Explain why random assignment matters", "Avoid peeking and other common errors"],
              explanation: [
                "An A/B test randomly splits users between the current version (control, A) and a change (variant, B), then compares a pre-chosen primary metric. Random assignment is what makes the comparison fair: on average, both groups are alike in every way except the change.",
                "Decide before you start: the primary metric, the minimum effect worth detecting, the sample size needed and the test duration. Run for whole weeks so weekday and weekend behaviour are both included.",
                "Do not stop the test the first time the result looks significant. Checking repeatedly and stopping early (\"peeking\") greatly increases false positives. Also be wary of testing many metrics and highlighting whichever one happened to win.",
              ],
              keyTerms: [
                { term: "Control", definition: "The group that sees the current experience." },
                { term: "Variant", definition: "The group that sees the change being tested." },
                { term: "Primary metric", definition: "The single metric chosen in advance to decide the test." },
                { term: "Peeking", definition: "Checking results repeatedly and stopping as soon as they look significant." },
              ],
              steps: [
                { title: "Hypothesis", body: "\"Showing delivery dates on product pages will increase checkout conversion.\"" },
                { title: "Design", body: "Choose the primary metric, minimum detectable effect and sample size." },
                { title: "Run", body: "Randomly assign users, run for full weeks, do not change the test midway." },
                { title: "Analyse", body: "Compare the primary metric, report effect size and interval, then check guardrail metrics." },
              ],
              mistakes: [
                { mistake: "Letting users choose which version they see.", fix: "Assign randomly; self-selection breaks the comparison." },
                { mistake: "Stopping on the first significant day.", fix: "Fix the sample size or duration in advance and stick to it." },
              ],
              summary: ["Randomisation makes A/B comparisons fair.", "Fix metric, size and duration before starting.", "Peeking and metric-shopping create false wins."],
            },
            quiz: [
              mc(
                "Why are users randomly assigned to A and B?",
                ["So the groups differ only by the change being tested", "To make the test finish faster", "So that B always wins", "To reduce the number of users needed to zero"],
                "Randomisation balances everything else between groups, so differences can be attributed to the change.",
              ),
              mc(
                "A team checks their test every hour and stops it as soon as p < 0.05. What is the risk?",
                ["A much higher chance of a false positive", "The test becomes more accurate", "No risk, as long as p < 0.05", "The sample becomes biased towards control"],
                "Repeated peeking gives chance many opportunities to cross the threshold, inflating false positives.",
                { type: "scenario" },
              ),
              tf("An A/B test should run for whole weeks when user behaviour differs by day of week.", true, "Full weeks avoid over-representing weekdays or weekends in the result."),
            ],
          },
        ],
      },
    ],
  },
];
