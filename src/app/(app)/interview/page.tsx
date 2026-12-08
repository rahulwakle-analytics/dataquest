import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, FileText, Linkedin, Map, Terminal } from "lucide-react";
import { QuizCard } from "@/components/catalog/quiz-card";
import { MockInterview } from "@/components/career/mock-interview";
import { QuestionBank } from "@/components/career/question-bank";
import { PageShell, PageTitle } from "@/components/page-shell";
import { Badge, difficultyVariant } from "@/components/ui/badge";
import { caseStudies, interviewQuestions } from "@/content/career";
import { getViewer } from "@/lib/auth/session";
import { getPassedQuizIds, getSubject, LEVEL_LABEL } from "@/lib/catalog/queries";
import { listChallenges } from "@/lib/practice/repo";

export const metadata: Metadata = {
  title: "Interview Preparation for data analysts",
  description: "Prepare for data analyst interviews: a structured course, technical and behavioural question banks, a self-assessed mock interview, SQL interview problems and business case studies.",
  alternates: { canonical: "/interview" },
};

const sections = [
  { href: "#course", label: "Course and tests" },
  { href: "#questions", label: "Question bank" },
  { href: "#mock", label: "Mock interview" },
  { href: "#sql", label: "SQL problems" },
  { href: "#cases", label: "Case studies" },
  { href: "#materials", label: "Resume and portfolio" },
];

function Section({ id, title, lead, children }: { id: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-border pt-10">
      <h2 id={`${id}-h`} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-1.5 max-w-3xl text-sm text-muted">{lead}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default async function InterviewPage() {
  const viewer = await getViewer();
  const [detail, sql] = await Promise.all([getSubject("interview-prep"), listChallenges("sql")]);
  const passed = await getPassedQuizIds(viewer?.id ?? null);
  const sqlSet = sql.filter((c) => c.difficulty !== "Easy");

  return (
    <PageShell>
      <PageTitle
        eyebrow="Interview preparation"
        title="Walk into the interview ready"
        description="Everything for the last stretch in one place: a structured course with tests, the questions analysts are asked, timed self-practice, SQL problems at interview level and business cases."
      />
      <nav aria-label="Interview preparation sections" className="mb-10 flex flex-wrap gap-2 text-sm">
        {sections.map((s) => (
          <a key={s.href} href={s.href} className="rounded-full border border-border px-3 py-1.5 text-muted hover:border-primary hover:text-foreground">
            {s.label}
          </a>
        ))}
      </nav>

      <div className="space-y-12">
        <Section id="course" title="Course and tests" lead="Learn the structure behind good answers, then check yourself with quizzes that count towards your progress and XP.">
          {detail?.subject.courses.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {detail.subject.courses.map((c) => (
                <Link key={c.id} href={`/courses/interview-prep/${c.slug}`} className="group lift rounded-2xl border border-border bg-card p-5 hover:border-primary/50">
                  <Badge variant="neutral">{LEVEL_LABEL[c.level]}</Badge>
                  <h3 className="mt-3 font-semibold">{c.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {c.lessonCount} lessons · about {c.minutes} minutes
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Open course <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
              {detail.quizzes.map((q) => (
                <QuizCard key={q.id} quiz={q} passed={passed.has(q.id)} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">The interview course is not published yet.</p>
          )}
        </Section>

        <Section id="questions" title="Question bank" lead={`${interviewQuestions.length} questions analysts are commonly asked. Answer each aloud before you reveal what a good answer covers.`}>
          <QuestionBank questions={interviewQuestions} />
        </Section>

        <Section id="mock" title="Mock interview" lead="Practise under light time pressure. This is self-assessed: you compare your answer with the key points and rate yourself. It is not scored by a person.">
          <MockInterview questions={interviewQuestions} />
        </Section>

        <Section id="sql" title="SQL problems at interview level" lead={`${sqlSet.length} medium and hard challenges that run on a real SQL engine in your browser and are checked against test cases.`}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {sqlSet.map((c) => (
              <li key={c.slug}>
                <Link href={`/practice/sql/${c.slug}`} className="flex items-center justify-between gap-3 lift rounded-xl border border-border bg-card px-4 py-3 text-sm hover:border-primary/50">
                  <span className="flex items-center gap-2">
                    <Terminal className="size-4 text-primary" aria-hidden="true" />
                    {c.title}
                  </span>
                  <Badge variant={difficultyVariant(c.difficulty)}>{c.difficulty}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="cases" title="Business case studies" lead="Cases test how you think, not whether you reach one right answer. Read the prompt, plan your approach, then compare with the worked approach.">
          <div className="grid gap-4 md:grid-cols-2">
            {caseStudies.map((c) => (
              <article key={c.title} className="rounded-2xl border border-border bg-card p-5">
                <Briefcase className="size-5 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{c.prompt}</p>
              </article>
            ))}
          </div>
          <Link href="/career#cases" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            Work through each case with clarifying questions and a model answer <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Section>

        <Section id="materials" title="Resume, portfolio and LinkedIn" lead="Get shortlisted first. These guides show what recruiters look for and how to present your projects.">
          <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/career#resume", icon: FileText, title: "Resume", body: "Write bullet points that show impact, with a before-and-after example." },
              { href: "/career#portfolio", icon: Briefcase, title: "Portfolio", body: "Three well-explained projects, each showing a different skill." },
              { href: "/career#linkedin", icon: Linkedin, title: "LinkedIn", body: "A headline and About section that recruiters find." },
              { href: "/roadmap", icon: Map, title: "Learning roadmap", body: "The order to learn skills in, from first spreadsheet to job-ready." },
            ].map((m) => (
              <Link key={m.href} href={m.href} className="group lift rounded-2xl border border-border bg-card p-5 hover:border-primary/50">
                <m.icon className="size-5 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">{m.title}</h3>
                <p className="mt-1 text-sm text-muted">{m.body}</p>
              </Link>
            ))}
          </div>
        </Section>
      </div>
    </PageShell>
  );
}
