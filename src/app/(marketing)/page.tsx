import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  Database,
  Flame,
  Gauge,
  ListChecks,
  Mic,
  Route,
  Table2,
  Trophy,
} from "lucide-react";
import { SubjectIcon } from "@/components/catalog/subject-icon";
import { Faq } from "@/components/home/faq";
import { ProductPreview } from "@/components/home/product-preview";
import { PricingTable } from "@/components/pricing-table";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { projects } from "@/content/projects";
import { isMentorConfigured } from "@/lib/ai/mentor";
import { getViewer } from "@/lib/auth/session";
import { LEVEL_LABEL, LEVELS, listSubjects, type SubjectSummary } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

const FIRST_LESSON = "/courses/sql/sql-fundamentals/select";

const steps = [
  { icon: BookOpen, title: "Learn the concept", body: "Short lessons explain one idea at a time: objectives, key terms, a worked example, a business scenario and the mistakes people usually make." },
  { icon: Code2, title: "Practise on real data", body: "Write SQL, Excel formulas and pandas code against realistic business datasets. Your answer is run and checked, not self-marked." },
  { icon: CheckCircle2, title: "Prove you understood", body: "Topic quizzes, chapter tests and final assessments are scored on the server, with an explanation for every answer and your weak topics highlighted." },
];

const playgrounds = [
  { href: "/practice/sql", icon: Database, title: "SQL", body: "Run queries on DuckDB, a real SQL engine, inside your browser. Results are compared with the expected answer on two datasets." },
  { href: "/practice/excel", icon: Table2, title: "Excel", body: "An editable spreadsheet with formulas such as SUMIFS and XLOOKUP, plus sort-and-filter tasks. Every result is calculated and checked." },
  { href: "/practice/python", icon: Code2, title: "Python", body: "Write Python and pandas that runs on a real interpreter (Pyodide) in an isolated browser sandbox, checked against test data." },
  { href: "/practice/powerbi", icon: Gauge, title: "Power BI", body: "Data modelling, DAX and dashboard-reading exercises. This is a guided simulation, not a copy of Power BI Desktop." },
];

async function getCounts(subjects: SubjectSummary[]) {
  const supabase = await createClient();
  const [quizzes, challenges] = await Promise.all([
    supabase.from("quizzes").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("challenges").select("id", { count: "exact", head: true }).eq("is_published", true),
  ]);
  return {
    subjects: subjects.length,
    courses: subjects.reduce((n, s) => n + s.courses.length, 0),
    lessons: subjects.reduce((n, s) => n + s.lessonCount, 0),
    quizzes: quizzes.count ?? 0,
    challenges: challenges.count ?? 0,
  };
}

export default async function HomePage() {
  const [subjects, viewer] = await Promise.all([listSubjects().catch(() => [] as SubjectSummary[]), getViewer()]);
  const counts = await getCounts(subjects).catch(() => null);
  const mentor = isMentorConfigured();
  const primaryCta = viewer ? { href: "/home", label: "Go to your dashboard" } : { href: "/signup", label: "Create a free account" };

  const features = [
    { icon: ListChecks, title: "Seven question types", body: "Single and multiple choice, true/false, scenarios, output prediction, code interpretation and business cases, with optional timers." },
    { icon: Trophy, title: "XP and achievements", body: "XP is awarded on the server, once per lesson, quiz or challenge, so retries and refreshes never inflate your score." },
    { icon: Flame, title: "Streaks and weekly goals", body: "Your streak and weekly goal are based on lessons, quizzes and challenges you actually completed." },
    { icon: Mic, title: "Interview preparation", body: "A question bank, mock interview practice, case studies and the harder SQL challenges employers like to ask." },
    ...(mentor
      ? [{ icon: Bot, title: "AI mentor", body: "Ask for an explanation or a hint on any lesson. Answers are labelled as AI-generated, and daily usage limits keep it fair." }]
      : []),
    { icon: Briefcase, title: "Career centre", body: "Resume, portfolio and LinkedIn checklists, plus a nine-stage roadmap from fundamentals to your first role." },
  ];

  const faq = [
    {
      q: "Is it free?",
      a: "Yes. Every published course, quiz, practice challenge and project is free. A Pro plan may come later, but payments are not active and nothing can be bought today.",
    },
    {
      q: "Do I need an account?",
      a: "You can read lessons and try practice challenges without one. A free account saves your progress, quiz attempts, XP and streak across devices.",
    },
    {
      q: "Which subjects are covered?",
      a: subjects.length
        ? `${subjects.map((s) => s.name).join(", ")}. Each subject is organised by level, from beginner upward.`
        : "Data analytics fundamentals, Excel, SQL, Power BI, Python, statistics, data visualization, Tableau, business analytics and interview preparation.",
    },
    {
      q: "How are answers checked?",
      a: "Quizzes are scored on the server, and the answer key is not sent to your browser before you submit. SQL, Excel and Python challenges run your work and compare the result with the expected output on test data.",
    },
    {
      q: "Do I need to install anything?",
      a: "No. The SQL engine, spreadsheet and Python interpreter all run in your browser. Datasets can also be downloaded as CSV for your own tools.",
    },
    {
      q: "Who is it for?",
      a: "Beginners moving into data analytics, students and recent graduates, career changers, and working analysts sharpening their Excel, SQL, Power BI and Python skills.",
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-[radial-gradient(60%_60%_at_50%_0%,rgb(var(--primary)/0.18),transparent_70%),radial-gradient(40%_40%_at_85%_10%,rgb(var(--violet)/0.12),transparent_70%)]"
        />
        <div className="container relative pb-12 pt-16 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="primary" className="mb-6">
              Free data analytics courses, quizzes and practice
            </Badge>
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
              Become a data analyst{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">by doing the work.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
              Structured lessons, quizzes that explain every answer, and hands-on SQL, Excel, Python and Power BI practice on realistic business data.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href={primaryCta.href}>
                  {primaryCta.label} <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto">
                <Link href="/courses">Explore courses</Link>
              </Button>
            </div>
            {counts && counts.lessons > 0 && (
              <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: "Subjects", value: counts.subjects },
                  { label: "Lessons", value: counts.lessons },
                  { label: "Quizzes and tests", value: counts.quizzes },
                  { label: "Practice challenges", value: counts.challenges },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-border bg-card/60 px-4 py-3">
                    <dt className="text-xs text-muted">{s.label}</dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="mx-auto mt-14 max-w-5xl">
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* Subjects */}
      <Section
        id="subjects"
        className="bg-surface/50"
        eyebrow="What you can learn"
        title={subjects.length ? `${subjects.length} subjects, one learning path` : "Subjects analysts are hired for"}
        lead="Each subject is split into levels, with lessons, topic quizzes, chapter tests and a final assessment."
      >
        {subjects.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {subjects.map((s) => {
              const levels = LEVELS.filter((lv) => s.courses.some((c) => c.level === lv));
              return (
                <li key={s.slug}>
                  <Link href={`/courses/${s.slug}`} className="group block h-full focus-visible:outline-none">
                    <Card className="flex h-full flex-col p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/50 group-focus-visible:ring-2 group-focus-visible:ring-primary motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                      <SubjectIcon icon={s.icon} accent={s.accent} />
                      <h3 className="mt-4 font-semibold">{s.name}</h3>
                      <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{s.tagline}</p>
                      <p className="mt-4 text-xs text-muted">
                        {s.lessonCount} {s.lessonCount === 1 ? "lesson" : "lessons"}
                        {levels.length > 0 && ` · ${levels.map((lv) => LEVEL_LABEL[lv]).join(", ")}`}
                      </p>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <Card className="p-6 text-center text-muted">
            The course catalogue is not available right now. <Link className="text-primary underline" href="/courses">Try the course list</Link>.
          </Card>
        )}
      </Section>

      {/* How it works */}
      <Section id="how-it-works" eyebrow="How it works" title="Learn it, use it, prove it">
        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title}>
              <Card className="h-full p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <s.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium text-muted">Step {i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      {/* Playgrounds */}
      <Section
        id="practice"
        className="bg-surface/50"
        eyebrow="Hands-on practice"
        title="Four playgrounds, no installs"
        lead="Practice runs in your browser, isolated from the platform's own database."
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {playgrounds.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="group block h-full focus-visible:outline-none">
                <Card className="flex h-full flex-col p-5 transition-colors duration-200 group-hover:border-primary/50 group-focus-visible:ring-2 group-focus-visible:ring-primary">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                    <p.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-semibold">{p.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Open practice <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Career route */}
      <Section
        id="career"
        eyebrow="New to data analytics?"
        title="Learn the job, not just the tools"
        lead="Start by understanding what an analyst does, follow a roadmap, then prepare for interviews."
      >
        <ol className="grid gap-4 md:grid-cols-3">
          {[
            { href: "/explore", icon: Compass, step: "1. Explore", title: "Understand the profession", body: "What analysts do each day, the skills employers want, role types and career paths, with worked workplace scenarios." },
            { href: "/roadmap", icon: Route, step: "2. Follow the roadmap", title: "Nine stages, in order", body: "Fundamentals, Excel, SQL, statistics, Power BI, Python, projects, interviews and job readiness." },
            { href: "/interview", icon: Briefcase, step: "3. Get interview-ready", title: "Interview preparation", body: "Question bank, mock interview practice, case studies and timed assessments." },
          ].map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="group block h-full focus-visible:outline-none">
                <Card className="flex h-full flex-col p-6 transition-colors duration-200 group-hover:border-primary/50 group-focus-visible:ring-2 group-focus-visible:ring-primary">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <c.icon className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-5 text-sm font-medium text-primary">{c.step}</p>
                  <h3 className="mt-1 text-lg font-semibold">{c.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{c.body}</p>
                </Card>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      {/* Features */}
      <Section id="features" className="bg-surface/50" eyebrow="Built to keep you going" title="Feedback you can trust">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <li key={f.title}>
              <Card className="h-full p-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <f.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      {/* Projects */}
      <Section id="projects" eyebrow="Guided projects" title="Briefs you can turn into portfolio pieces" lead="Each project starts from a business problem and ends with something you can show an employer.">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects#${p.slug}`} className="group block h-full focus-visible:outline-none">
                <Card className="flex h-full flex-col p-5 transition-colors duration-200 group-hover:border-primary/50 group-focus-visible:ring-2 group-focus-visible:ring-primary">
                  <div className="flex flex-wrap gap-2">
                    {p.tools.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                  <h3 className="mt-4 font-semibold">{p.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.problem}</p>
                  <span className="mt-4 text-sm text-muted">
                    {p.tasks.length} tasks · {p.deliverables.length} deliverables
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Pricing */}
      <Section id="pricing" eyebrow="Pricing" title="Free while we grow" className="bg-surface/50">
        <PricingTable />
      </Section>

      {/* FAQ */}
      <Section id="faq" eyebrow="FAQ" title="Questions, answered plainly">
        <Faq items={faq} />
      </Section>

      {/* Closing CTA */}
      <section className="pb-24">
        <div className="container">
          <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 via-card to-secondary/15 p-10 text-center sm:p-14">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Write your first query in ten minutes</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">Open the first SQL lesson, run the examples and answer its knowledge check.</p>
            <Button asChild size="lg" className="mt-8">
              <Link href={FIRST_LESSON}>
                Start the first lesson <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
