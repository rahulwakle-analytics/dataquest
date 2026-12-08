import type { LucideIcon } from "lucide-react";
import { Award, BookOpen, Bot, Compass, FolderKanban, GraduationCap, Home, ListChecks, MessagesSquare, NotebookText, Shield, Terminal, User } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; auth?: boolean; staff?: boolean; match?: string[]; ready?: boolean };

/** Sections that are not built yet stay hidden rather than linking to an empty page. */
export const READY = new Set(["/home", "/courses", "/my-learning", "/quizzes", "/study", "/practice", "/projects", "/interview", "/mentor", "/achievements", "/profile", "/admin"]);
export type NavGroup = { label: string; items: NavItem[] };

/** Main application navigation, grouped so the sidebar stays scannable. */
export const navGroups: NavGroup[] = [
  {
    label: "Learn",
    items: [
      { label: "Home", href: "/home", icon: Home, auth: true },
      { label: "Explore Courses", href: "/courses", icon: Compass, match: ["/courses"] },
      { label: "My Learning", href: "/my-learning", icon: BookOpen, auth: true },
      { label: "Quizzes", href: "/quizzes", icon: ListChecks },
      { label: "Study Material", href: "/study", icon: NotebookText },
    ],
  },
  {
    label: "Practice",
    items: [
      { label: "Practice", href: "/practice", icon: Terminal, match: ["/practice", "/datasets"] },
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "Interview Prep", href: "/interview", icon: MessagesSquare, match: ["/interview", "/career", "/roadmap", "/explore"] },
    ],
  },
  {
    label: "Grow",
    items: [
      { label: "AI Mentor", href: "/mentor", icon: Bot, auth: true },
      { label: "Achievements", href: "/achievements", icon: Award, auth: true },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Profile", href: "/profile", icon: User, auth: true },
      { label: "Admin", href: "/admin", icon: Shield, auth: true, staff: true },
    ],
  },
];

/** Bottom tab bar on phones: the five most-used destinations. */
export const mobileTabs: NavItem[] = [
  { label: "Home", href: "/home", icon: Home, auth: true },
  { label: "Courses", href: "/courses", icon: GraduationCap, match: ["/courses"] },
  { label: "Practice", href: "/practice", icon: Terminal },
  { label: "Quizzes", href: "/quizzes", icon: ListChecks },
  { label: "Profile", href: "/profile", icon: User, auth: true },
];

export const isReady = (item: NavItem) => READY.has(item.href);

export function isActive(pathname: string, item: NavItem) {
  const prefixes = item.match ?? [item.href];
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}
