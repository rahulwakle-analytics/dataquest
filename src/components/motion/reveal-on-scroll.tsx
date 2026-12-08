"use client";

import { useEffect } from "react";

/**
 * Fades [data-reveal] blocks in as they scroll into view. Content is fully visible
 * without JavaScript: the hidden state only applies once this adds `js-reveal` to
 * <html>, and reduced-motion users skip the effect entirely (globals.css).
 */
export function RevealOnScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!targets.length || !("IntersectionObserver" in window)) return;

    // Anything already on screen shows immediately, so nothing flashes on load.
    const fold = window.innerHeight;
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < fold) el.dataset.shown = "";
    });
    root.classList.add("js-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.shown = "";
            observer.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    targets.filter((el) => !("shown" in el.dataset)).forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      root.classList.remove("js-reveal");
    };
  }, []);
  return null;
}
