import "server-only";
import type { CatalogItem, Tool } from "@/lib/practice-catalog";
import { listChallenges } from "@/lib/practice/repo";

/** Every published practice challenge across tools, for the unified Practice table. */
export async function getPracticeCatalog(): Promise<CatalogItem[]> {
  const [sql, excel, python, powerbi] = await Promise.all([listChallenges("sql"), listChallenges("excel"), listChallenges("python"), listChallenges("powerbi")]);
  const row = (engine: string, tool: Tool, href: (slug: string) => string) => (c: { slug: string; title: string; topics?: string[]; category?: string; difficulty: CatalogItem["difficulty"]; xp: number }) => ({
    id: `practice-${engine}/${c.slug}`,
    slug: c.slug,
    title: c.title,
    tool,
    topics: c.topics ?? (c.category ? [c.category] : []),
    difficulty: c.difficulty,
    xp: c.xp,
    href: href(c.slug),
  });
  return [
    ...sql.map(row("sql", "SQL", (s) => `/practice/sql/${s}`)),
    ...excel.map(row("excel", "Excel", (s) => `/practice/excel/${s}`)),
    ...python.map(row("python", "Python", (s) => `/practice/python/${s}`)),
    // Power BI exercises live on one page, so they link to an anchor there.
    ...powerbi.map(row("powerbi", "Power BI", (s) => `/practice/powerbi#${s}`)),
  ];
}
