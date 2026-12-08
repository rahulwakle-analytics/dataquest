export const site = {
  name: "Analyst Forge",
  tagline: "Learn data analytics by doing.",
  description:
    "A free, hands-on learning platform for data analysts: structured courses, quizzes with explanations, and real SQL, Excel and Python practice in your browser.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /**
   * Pro price is deliberately unset. Set it (for example "$12") once billing is
   * configured; until then the UI says pricing is announced at launch.
   */
  proPrice: null as string | null,
  /** Add real profile URLs here; links render only when a URL is present. */
  social: [
    { label: "YouTube", href: "" },
    { label: "LinkedIn", href: "" },
    { label: "X", href: "" },
    { label: "GitHub", href: "" },
  ],
  /** Public navigation on the marketing pages. The app itself uses lib/nav.ts. */
  nav: [
    { label: "Courses", href: "/courses" },
    { label: "Practice", href: "/practice" },
    { label: "Quizzes", href: "/quizzes" },
    { label: "Projects", href: "/projects" },
    { label: "Interview Prep", href: "/interview" },
  ],
};
