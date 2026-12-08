"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** "On this page" list that highlights the section currently being read. */
export function TocSpy({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const sections = items.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = sections.find((s) => visible.get(s.id));
        if (first) setActive(first.id);
      },
      // A band across the upper part of the viewport, below the sticky header.
      { rootMargin: "-80px 0px -55% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  return (
    <ul className="relative flex flex-col border-l border-border text-sm">
      {items.map((t) => {
        const on = t.id === active;
        return (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              aria-current={on ? "location" : undefined}
              className={cn(
                "focus-ring -ml-px block border-l-2 py-1 pl-3 transition-colors duration-200",
                on ? "border-primary font-medium text-foreground" : "border-transparent text-muted hover:border-border hover:text-foreground",
              )}
            >
              {t.label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
