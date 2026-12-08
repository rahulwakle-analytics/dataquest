import { BarChart3, Briefcase, Code2, Compass, Database, LayoutDashboard, Mic, PieChart, Sheet, Sigma, BookOpen, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  sheet: Sheet,
  database: Database,
  "bar-chart": BarChart3,
  code: Code2,
  sigma: Sigma,
  "pie-chart": PieChart,
  layout: LayoutDashboard,
  briefcase: Briefcase,
  mic: Mic,
};

const ACCENTS: Record<string, string> = {
  teal: "bg-primary/10 text-primary ring-primary/25",
  blue: "bg-secondary/10 text-secondary ring-secondary/25",
  green: "bg-success/10 text-success ring-success/25",
  amber: "bg-warning/10 text-warning ring-warning/25",
  violet: "bg-violet/10 text-violet ring-violet/25",
};

export function SubjectIcon({ icon, accent = "teal", size = "md", className }: { icon: string; accent?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const Icon = ICONS[icon] ?? BookOpen;
  const box = size === "lg" ? "size-14 rounded-2xl" : size === "sm" ? "size-8 rounded-lg" : "size-11 rounded-xl";
  const glyph = size === "lg" ? "size-7" : size === "sm" ? "size-4" : "size-5";
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center ring-1", box, ACCENTS[accent] ?? ACCENTS.teal, className)}>
      <Icon className={glyph} />
    </span>
  );
}
