"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, isReady, navGroups, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

export type ShellViewer = { displayName: string; avatarUrl: string | null; xp: number; streak: number; isStaff: boolean } | null;

export function visibleItems(items: NavItem[], viewer: ShellViewer) {
  return items.filter((i) => isReady(i) && (!i.staff || viewer?.isStaff));
}

export function SidebarNav({ viewer, onNavigate }: { viewer: ShellViewer; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-6">
      {navGroups.map((group) => {
        const items = visibleItems(group.items, viewer);
        if (!items.length) return null;
        return (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-xs font-medium text-muted/80">{group.label}</p>
            <ul className="flex flex-col gap-0.5">
              {items.map((item) => {
                const active = isActive(pathname, item);
                const locked = item.auth && !viewer;
                const href = locked ? `/login?next=${encodeURIComponent(item.href)}` : item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "focus-ring group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                        active
                          ? "bg-primary/10 text-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-primary"
                          : "text-muted hover:bg-surface hover:text-foreground",
                      )}
                    >
                      <item.icon className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted group-hover:text-foreground")} aria-hidden />
                      <span className="flex-1">{item.label}</span>
                      {locked && <span className="text-[10px] font-normal text-muted/70">Sign in</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
