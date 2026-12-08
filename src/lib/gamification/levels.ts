/**
 * Transparent level rules. Level n starts at 50 * n * (n - 1) XP: 0, 100, 300, 600, 1000, ...
 * Each level needs 100 XP more than the one before, so early levels come quickly.
 */
export function levelForXp(xp: number) {
  const level = Math.floor((1 + Math.sqrt(1 + (8 * Math.max(0, xp)) / 100)) / 2);
  const start = 50 * level * (level - 1);
  const next = 50 * (level + 1) * level;
  return { level, start, next, progress: (xp - start) / (next - start), toNext: next - xp };
}

const TITLES = ["Newcomer", "Explorer", "Apprentice Analyst", "Junior Analyst", "Analyst", "Senior Analyst", "Lead Analyst", "Principal Analyst"];
export const levelTitle = (level: number) => TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))];

/** Skill level per subject from XP earned in that subject. */
export function skillTier(xp: number): { label: string; next: number | null } {
  if (xp >= 1500) return { label: "Expert", next: null };
  if (xp >= 600) return { label: "Proficient", next: 1500 };
  if (xp >= 200) return { label: "Practitioner", next: 600 };
  if (xp > 0) return { label: "Beginner", next: 200 };
  return { label: "Not started", next: 1 };
}

/** A streak is only "current" if the learner was active today or yesterday in their own timezone. */
export function effectiveStreak(profile: { current_streak: number; last_active_date: string | null; timezone: string }, now = new Date()) {
  if (!profile.last_active_date) return 0;
  let today: string;
  try {
    today = new Intl.DateTimeFormat("en-CA", { timeZone: profile.timezone || "UTC" }).format(now);
  } catch {
    today = now.toISOString().slice(0, 10);
  }
  const days = Math.round((Date.parse(today) - Date.parse(profile.last_active_date)) / 86_400_000);
  return days <= 1 ? profile.current_streak : 0;
}
