/**
 * A single cross-tool index of every published practice challenge (SQL, Excel, Python, Power BI)
 * for the unified Practice page, read from the database. Status comes from real saved progress,
 * never a fabricated acceptance rate or solved count.
 */
export type Tool = "SQL" | "Excel" | "Python" | "Power BI";
export const TOOLS: Tool[] = ["SQL", "Excel", "Python", "Power BI"];

export type CatalogItem = {
  id: string;
  slug: string;
  title: string;
  tool: Tool;
  topics: string[];
  difficulty: "Easy" | "Medium" | "Hard";
  xp: number;
  href: string;
};
