import { mc, tf, type CourseSeed } from "../seed-types";

export const dataVisualization: CourseSeed[] = [
  {
    slug: "visualization-foundations",
    title: "Visualization Foundations",
    level: "beginner",
    summary: "Pick the right chart, remove clutter and design for every reader.",
    description:
      "Learn to choose charts by the question they answer, design them so the main point is obvious, and avoid the common ways charts mislead. The principles apply in Excel, Power BI, Tableau and Python alike.",
    modules: [
      {
        slug: "choosing-charts",
        title: "Choosing the right chart",
        summary: "Match the chart to the comparison you need to show.",
        lessons: [
          {
            slug: "chart-selection",
            title: "Choosing a chart by its question",
            summary: "Comparison, trend, part-to-whole, distribution and relationship.",
            minutes: 11,
            content: {
              objectives: ["Match common business questions to chart types", "Explain why bar charts are usually better than pie charts", "Choose a chart for distributions and relationships"],
              explanation: [
                "Start from the question, not the chart gallery. Most business questions fall into five groups: comparing categories, showing change over time, showing parts of a whole, showing a distribution, and showing a relationship between two measures.",
                "For comparing categories, use a bar chart sorted by value. For change over time, use a line chart with time on the horizontal axis. For parts of a whole, a stacked bar or a simple bar of percentages is usually clearer than a pie, because people compare lengths more accurately than angles.",
                "For distributions, such as order values or delivery times, use a histogram or box plot. For relationships between two numeric measures, such as ad spend and revenue, use a scatter plot.",
              ],
              keyTerms: [
                { term: "Categorical comparison", definition: "Comparing a measure across groups, such as revenue by region." },
                { term: "Time series", definition: "A measure tracked over regular time intervals." },
                { term: "Histogram", definition: "A chart that groups numeric values into bins to show their distribution." },
                { term: "Scatter plot", definition: "Points plotted by two numeric measures to show their relationship." },
              ],
              examples: [
                { title: "Revenue by region", note: "Horizontal bar chart sorted from largest to smallest." },
                { title: "Monthly active users", note: "Line chart, months on the x-axis." },
                { title: "Order value distribution", note: "Histogram with sensible bins, such as 10-unit bands." },
                { title: "Ad spend vs sales", note: "Scatter plot, one point per campaign." },
              ],
              mistakes: [
                { mistake: "Using a pie chart with eight similar slices.", fix: "Use a sorted bar chart so small differences are visible." },
                { mistake: "Using a line chart for unordered categories.", fix: "Lines imply continuity; use bars for categories." },
              ],
              summary: ["Choose charts by the question.", "Bars for comparison, lines for time, histograms for distributions, scatter for relationships.", "Lengths beat angles."],
            },
            quiz: [
              mc(
                "You need to show how monthly revenue changed over the last two years. Which chart fits best?",
                ["Line chart", "Pie chart", "Scatter plot", "Histogram"],
                "Line charts show change over an ordered time axis clearly.",
              ),
              mc(
                "A manager wants to compare sales across 12 product categories. Which choice is clearest?",
                ["A bar chart sorted by sales", "A pie chart with 12 slices", "A line chart with categories on the x-axis", "A table of 12 numbers in random order"],
                "Sorted bars make ranking and differences easy to read; 12 pie slices are hard to compare.",
                { type: "scenario" },
              ),
              mc(
                "Which chart best shows how delivery times are distributed across 5,000 orders?",
                ["Histogram", "Pie chart", "Stacked bar", "Line chart"],
                "A histogram groups values into bins to show the shape of a distribution.",
              ),
            ],
          },
          {
            slug: "honest-charts",
            title: "Honest axes and scales",
            summary: "Spot and avoid the common ways charts exaggerate or hide differences.",
            minutes: 9,
            content: {
              objectives: ["Explain when a bar chart axis must start at zero", "Recognise misleading dual axes and 3D effects", "Choose consistent scales across small multiples"],
              explanation: [
                "Bar length encodes value, so bar charts must start at zero. Starting the axis at 95 makes 98 look twice as large as 96.5. Line charts can use a non-zero axis because they encode change, but label it clearly.",
                "Dual-axis charts can suggest any relationship you like, because each axis can be stretched independently. Use them sparingly, or show two aligned charts instead.",
                "3D effects, shadows and perspective distort lengths and areas. When showing several small charts side by side, use the same scale on each so readers can compare them.",
              ],
              keyTerms: [
                { term: "Truncated axis", definition: "An axis that does not start at zero." },
                { term: "Dual axis", definition: "A chart with two vertical scales for two measures." },
                { term: "Small multiples", definition: "A grid of similar small charts, one per category, sharing scales." },
              ],
              mistakes: [
                { mistake: "Truncating a bar chart axis to make a small change look dramatic.", fix: "Start bars at zero, or switch to a line or dot chart of the change." },
                { mistake: "Different y-axis scales across side-by-side charts.", fix: "Fix a shared scale so visual size means the same thing." },
              ],
              summary: ["Bars start at zero.", "Be careful with dual axes.", "Avoid 3D; share scales across small multiples."],
            },
            quiz: [
              tf("A bar chart's value axis should start at zero.", true, "Bar length represents value, so a truncated axis exaggerates differences."),
              mc(
                "A bar chart shows conversion of 2.1% vs 2.3% with the y-axis starting at 2.0%. What impression does it create?",
                ["The second bar looks about three times as large, exaggerating a small difference", "An accurate impression of the difference", "The difference looks smaller than it is", "The bars look identical"],
                "Bars of 0.1 and 0.3 above the baseline make a 0.2-point difference look like a threefold gap.",
                { type: "scenario" },
              ),
              tf("3D bar charts improve accuracy because they show more depth.", false, "Perspective distorts lengths and makes values harder to read."),
            ],
          },
        ],
      },
      {
        slug: "designing-for-clarity",
        title: "Designing for clarity",
        summary: "Highlight the message and design for every reader.",
        lessons: [
          {
            slug: "declutter-and-highlight",
            title: "Declutter and highlight the message",
            summary: "Remove what does not help and draw attention to what does.",
            minutes: 10,
            content: {
              objectives: ["Remove chart elements that do not carry information", "Use colour to highlight one point", "Write chart titles that state the takeaway"],
              explanation: [
                "Every gridline, border, legend and label competes for attention. Remove what does not help the reader answer the question: heavy gridlines, redundant legends, decimal places nobody needs and background shading.",
                "Use colour with intent. Make most of the chart a neutral grey and colour only the bar or line that carries the message. If everything is highlighted, nothing is.",
                "Replace generic titles such as \"Revenue by month\" with the takeaway: \"Revenue recovered in Q3 after the pricing change\". Label lines directly at their end instead of using a separate legend.",
              ],
              keyTerms: [
                { term: "Chart junk", definition: "Visual elements that do not convey information." },
                { term: "Preattentive attributes", definition: "Features such as colour and size that the eye notices before conscious reading." },
                { term: "Direct labelling", definition: "Placing labels next to the data instead of in a legend." },
              ],
              mistakes: [
                { mistake: "A rainbow of colours for every category.", fix: "Use grey for context and one accent colour for the point you are making." },
                { mistake: "A title that only names the measure.", fix: "Write a title that states what the reader should conclude." },
              ],
              summary: ["Remove what does not inform.", "Use one accent colour for the message.", "Titles state the takeaway."],
            },
            quiz: [
              mc(
                "Which chart title is most effective for an executive audience?",
                ["North region drove 70% of Q2 growth", "Revenue by region, Q2", "Chart 3", "Regional data"],
                "A takeaway title tells the reader what to conclude before they study the chart.",
              ),
              mc(
                "You want readers to notice that one product line declined while others grew. What is the best use of colour?",
                ["Grey for all lines except the declining one, which uses a strong accent colour", "A different bright colour for every line", "All lines the same colour", "Colour the background red"],
                "Highlighting one series against neutral context draws attention to the message.",
                { type: "scenario" },
              ),
              tf("Adding more gridlines always makes charts easier to read.", false, "Heavy gridlines add clutter. Use light, few gridlines only where precise reading matters."),
            ],
          },
          {
            slug: "accessible-charts",
            title: "Accessible charts",
            summary: "Make charts readable for people with colour-vision deficiency and screen readers.",
            minutes: 9,
            content: {
              objectives: ["Avoid relying on colour alone", "Choose colour-blind-safe palettes", "Write useful alt text for charts"],
              explanation: [
                "Roughly 1 in 12 men and 1 in 200 women have some form of colour-vision deficiency, most commonly difficulty distinguishing red and green. A dashboard that uses red and green alone to mean bad and good fails these readers.",
                "Do not communicate with colour alone. Add labels, icons, patterns or position. Use palettes that differ in lightness as well as hue, and check sufficient contrast against the background.",
                "When a chart is shared as an image, add alt text that states the takeaway and the key numbers, for example \"Line chart: churn fell from 5.2% in January to 3.8% in June\".",
              ],
              keyTerms: [
                { term: "Colour-vision deficiency", definition: "Reduced ability to distinguish certain colours, most often red and green." },
                { term: "Contrast ratio", definition: "How different two colours are in luminance; higher is easier to read." },
                { term: "Alt text", definition: "A text description of an image for screen reader users." },
              ],
              mistakes: [
                { mistake: "Red/green status indicators with no labels.", fix: "Add text or icons such as ▲ and ▼ alongside colour." },
                { mistake: "Alt text that only says \"chart\".", fix: "Describe the chart type, the trend and the key values." },
              ],
              summary: ["Never rely on colour alone.", "Use palettes that vary in lightness.", "Alt text states the takeaway."],
            },
            quiz: [
              tf("Using only red and green to show good and bad performance is accessible to all readers.", false, "Red-green colour-vision deficiency is common. Add labels, icons or patterns."),
              mc(
                "Which alt text is most useful for a chart image?",
                ["Bar chart: the South region had the highest sales at 4.1M, about double the West at 2.0M", "Chart", "Image of a graph", "Sales chart (see above)"],
                "Good alt text describes the chart type, the main finding and the key values.",
              ),
              {
                type: "multiple",
                prompt: "Which techniques help readers who cannot distinguish colours? Select all that apply.",
                options: [
                  { label: "Direct labels on lines or bars", correct: true },
                  { label: "Icons or arrows alongside status colours", correct: true },
                  { label: "Colours that differ in lightness, not only hue", correct: true },
                  { label: "Using more shades of red and green" },
                ],
                explanation: "Labels, icons and lightness differences carry meaning without relying on hue.",
              },
            ],
          },
        ],
      },
    ],
  },
];
