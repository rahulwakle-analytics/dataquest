export type AchievementSeed = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  metric: "lessons_completed" | "quizzes_passed" | "perfect_quizzes" | "challenges_solved" | "xp" | "streak" | "courses_completed" | "subjects_started";
  threshold: number;
  xp: number;
};

/** Badges are awarded by the database (see _evaluate_achievements) from real recorded activity. */
export const achievements: AchievementSeed[] = [
  { slug: "first-lesson", name: "First Step", description: "Complete your first lesson.", icon: "footprints", metric: "lessons_completed", threshold: 1, xp: 10 },
  { slug: "ten-lessons", name: "Steady Learner", description: "Complete 10 lessons.", icon: "book-open", metric: "lessons_completed", threshold: 10, xp: 50 },
  { slug: "fifty-lessons", name: "Scholar", description: "Complete 50 lessons.", icon: "graduation-cap", metric: "lessons_completed", threshold: 50, xp: 200 },
  { slug: "first-quiz", name: "Quiz Taker", description: "Pass your first quiz.", icon: "check-circle", metric: "quizzes_passed", threshold: 1, xp: 10 },
  { slug: "ten-quizzes", name: "Quiz Regular", description: "Pass 10 different quizzes.", icon: "list-checks", metric: "quizzes_passed", threshold: 10, xp: 75 },
  { slug: "perfect-score", name: "Flawless", description: "Score 100% on a quiz.", icon: "target", metric: "perfect_quizzes", threshold: 1, xp: 25 },
  { slug: "five-perfect", name: "Precision", description: "Score 100% on 5 different quizzes.", icon: "crosshair", metric: "perfect_quizzes", threshold: 5, xp: 100 },
  { slug: "first-challenge", name: "Problem Solver", description: "Solve your first practice challenge.", icon: "puzzle", metric: "challenges_solved", threshold: 1, xp: 10 },
  { slug: "twenty-five-challenges", name: "Practitioner", description: "Solve 25 practice challenges.", icon: "hammer", metric: "challenges_solved", threshold: 25, xp: 150 },
  { slug: "streak-3", name: "On a Roll", description: "Learn on 3 days in a row.", icon: "flame", metric: "streak", threshold: 3, xp: 20 },
  { slug: "streak-7", name: "Week Streak", description: "Learn on 7 days in a row.", icon: "flame", metric: "streak", threshold: 7, xp: 60 },
  { slug: "streak-30", name: "Habit Formed", description: "Learn on 30 days in a row.", icon: "calendar-check", metric: "streak", threshold: 30, xp: 300 },
  { slug: "first-course", name: "Course Complete", description: "Finish every lesson in a course.", icon: "award", metric: "courses_completed", threshold: 1, xp: 50 },
  { slug: "explorer", name: "Explorer", description: "Start courses in 3 different subjects.", icon: "compass", metric: "subjects_started", threshold: 3, xp: 30 },
  { slug: "xp-1000", name: "Rising Analyst", description: "Earn 1,000 XP.", icon: "trending-up", metric: "xp", threshold: 1000, xp: 0 },
  { slug: "xp-5000", name: "Senior Analyst", description: "Earn 5,000 XP.", icon: "trophy", metric: "xp", threshold: 5000, xp: 0 },
];
