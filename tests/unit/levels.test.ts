import { describe, expect, it } from "vitest";
import { levelForXp, skillTier } from "@/lib/gamification/levels";

describe("levels", () => {
  it("follows the published thresholds", () => {
    expect(levelForXp(0).level).toBe(1);
    expect(levelForXp(99).level).toBe(1);
    expect(levelForXp(100).level).toBe(2);
    expect(levelForXp(299).level).toBe(2);
    expect(levelForXp(300).level).toBe(3);
    expect(levelForXp(1000).level).toBe(5);
  });
  it("reports progress toward the next level", () => {
    const l = levelForXp(150);
    expect(l.start).toBe(100);
    expect(l.next).toBe(300);
    expect(l.toNext).toBe(150);
    expect(l.progress).toBeCloseTo(0.25);
  });
  it("maps subject XP to skill tiers", () => {
    expect(skillTier(0).label).toBe("Not started");
    expect(skillTier(250).label).toBe("Practitioner");
    expect(skillTier(2000).next).toBeNull();
  });
});

import { effectiveStreak } from "@/lib/gamification/levels";
describe("effectiveStreak", () => {
  const now = new Date("2026-03-10T12:00:00Z");
  it("keeps a streak active through yesterday", () => {
    expect(effectiveStreak({ current_streak: 4, last_active_date: "2026-03-10", timezone: "UTC" }, now)).toBe(4);
    expect(effectiveStreak({ current_streak: 4, last_active_date: "2026-03-09", timezone: "UTC" }, now)).toBe(4);
  });
  it("drops to zero after a missed day", () => {
    expect(effectiveStreak({ current_streak: 4, last_active_date: "2026-03-08", timezone: "UTC" }, now)).toBe(0);
  });
  it("uses the learner's timezone", () => {
    // 12:00 UTC is already 11 March in Auckland, so 9 March was two days ago there.
    expect(effectiveStreak({ current_streak: 2, last_active_date: "2026-03-09", timezone: "Pacific/Auckland" }, now)).toBe(0);
  });
});
