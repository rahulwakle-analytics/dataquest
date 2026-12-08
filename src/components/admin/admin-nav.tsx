"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/content", label: "Courses and lessons" },
  { href: "/admin/questions", label: "Questions" },
  { href: "/admin/quizzes", label: "Quizzes" },
  { href: "/admin/resources", label: "Datasets and resources" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/users", label: "Users and progress", adminOnly: true },
  { href: "/admin/audit", label: "Audit log", adminOnly: true },
];

export function AdminNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto border-b border-border">
      {TABS.filter((t) => isAdmin || !t.adminOnly).map((t) => {
        const active = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn("-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm", active ? "border-primary text-foreground" : "border-transparent text-muted hover:text-foreground")}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
