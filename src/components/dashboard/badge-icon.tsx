import { Award, BookOpen, CalendarCheck, CheckCircle2, Compass, Crosshair, Flame, Footprints, GraduationCap, Hammer, ListChecks, Puzzle, Target, TrendingUp, Trophy, type LucideIcon } from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  award: Award,
  "book-open": BookOpen,
  "calendar-check": CalendarCheck,
  "check-circle": CheckCircle2,
  compass: Compass,
  crosshair: Crosshair,
  flame: Flame,
  footprints: Footprints,
  "graduation-cap": GraduationCap,
  hammer: Hammer,
  "list-checks": ListChecks,
  puzzle: Puzzle,
  target: Target,
  "trending-up": TrendingUp,
  trophy: Trophy,
};

export function BadgeIcon({ name, className }: { name: string; className?: string }) {
  const Icon = MAP[name] ?? Award;
  return <Icon className={className} aria-hidden />;
}
