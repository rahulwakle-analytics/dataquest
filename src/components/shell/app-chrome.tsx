"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Menu, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { isActive, isReady, mobileTabs } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { SidebarNav, type ShellViewer } from "./sidebar-nav";
import { UserMenu } from "./user-menu";

export function AppChrome({ viewer, children }: { viewer: ShellViewer; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-surface/40 lg:flex print:hidden">
        <div className="flex h-16 items-center px-5">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-6 pt-2">
          <SidebarNav viewer={viewer} />
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button className="absolute inset-0 bg-background/70 backdrop-blur-sm" aria-label="Close navigation" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 animate-fade-in flex-col border-r border-border bg-surface">
            <div className="flex h-16 items-center justify-between px-5">
              <Logo />
              <Button variant="ghost" size="icon" aria-label="Close navigation" onClick={() => setOpen(false)}>
                <X />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-6">
              <SidebarNav viewer={viewer} onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 print:hidden items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}>
            <Menu />
          </Button>
          <Logo className="lg:hidden" />
          <div className="flex-1" />
          {viewer && (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/achievements" className="focus-ring flex items-center gap-1.5 rounded-full border border-border bg-surface/60 px-3 py-1 text-sm transition-colors hover:border-primary/40" title="Current learning streak">
                <Flame className="size-4 text-warning" aria-hidden />
                <span className="font-medium tabular-nums">{viewer.streak}</span>
                <span className="sr-only">day streak</span>
              </Link>
              <Link href="/achievements" className="focus-ring flex items-center gap-1.5 rounded-full border border-border bg-surface/60 px-3 py-1 text-sm transition-colors hover:border-primary/40" title="Total XP">
                <Zap className="size-4 text-primary" aria-hidden />
                <span className="font-medium tabular-nums">{viewer.xp.toLocaleString()}</span>
                <span className="sr-only">XP</span>
              </Link>
            </div>
          )}
          <ThemeToggle />
          {viewer ? (
            <UserMenu viewer={viewer} />
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href={`/login?next=${encodeURIComponent(pathname)}`}>Sign in</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/signup">Start free</Link>
              </Button>
            </div>
          )}
        </header>
        <main id="main" className="relative isolate flex-1 pb-20 lg:pb-0">
          <div aria-hidden className="app-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-80" />
          {children}
        </main>
      </div>

      {/* Mobile tab bar */}
      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-40 print:hidden border-t border-border bg-background/95 backdrop-blur lg:hidden">
        <ul className="flex">
          {mobileTabs.filter(isReady).map((tab) => {
            const active = isActive(pathname, tab);
            const href = tab.auth && !viewer ? `/login?next=${encodeURIComponent(tab.href)}` : tab.href;
            return (
              <li key={tab.href} className="flex-1">
                <Link href={href} aria-current={active ? "page" : undefined} className={cn("focus-ring flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium", active ? "text-primary" : "text-muted")}>
                  <tab.icon className="size-5" aria-hidden />
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
