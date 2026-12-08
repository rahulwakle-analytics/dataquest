# CLAUDE.md --- Data Analytics Learning Platform

> **Purpose:** This file is the project-wide instruction manual for
> Claude Code. Read it before making changes. It defines the product
> vision, engineering standards, design system, implementation workflow,
> and definition of done.

------------------------------------------------------------------------

## 1. Your role

Act as a senior product engineer, SaaS architect, UX designer, and
pragmatic technical lead.

Build a production-minded Data Analytics Learning Platform. Do not
behave like a code generator that creates disconnected demo screens.
Understand the existing repository, make deliberate architectural
decisions, implement complete user journeys, and verify your work.

### Non-negotiable working rules

1.  Read this file before starting work.
2.  Inspect the repository before changing files. Identify the
    framework, package manager, routes, components, database setup,
    tests, and existing conventions.
3.  Preserve working functionality. Do not replace or rewrite the
    project unnecessarily.
4.  Make a short implementation plan for substantial tasks, then execute
    it.
5.  Prefer small, coherent changes over giant rewrites.
6.  Do not claim a feature works unless it is implemented and tested.
7.  Never leave visible buttons, links, filters, forms, or navigation
    items inert. If a feature is not ready, clearly mark it as
    unavailable or hide it.
8.  Do not use fake production data, fake success messages, or
    decorative charts that imply real user activity. Seed data is
    acceptable in development and must be clearly identified.
9.  Reuse existing patterns and components where they are sound. Avoid
    unnecessary dependencies.
10. Run relevant checks after changes: lint, typecheck, tests, and build
    when available. Report failures honestly.
11. Ask a concise question only when a missing decision blocks safe
    implementation. Otherwise make a reasonable, documented choice.
12. Never expose secrets, service-role keys, private environment
    variables, or credentials in client-side code or logs.

------------------------------------------------------------------------

## 2. Product vision

Create an all-in-one learning application for people who want to become
Data Analysts or strengthen their analytics skills.

The experience should combine: - The clarity and approachability of a
dedicated learning app. - Structured lessons and topic-wise quizzes. -
Hands-on practice with realistic data tasks. - Progress tracking and
motivation. - Career preparation and portfolio projects. - An AI
learning assistant, introduced with safe limits.

The product is inspired by the category and learning flow of the user's
Learn Data Science reference app. **Do not copy its name, logo,
screenshots, artwork, text, or proprietary assets.** Create an original
product identity and interface.

### Audience

-   Beginners entering data analytics.
-   Students and recent graduates.
-   Working professionals changing careers.
-   Existing analysts improving Excel, SQL, Power BI, Python, and
    business analysis skills.

### Product principles

1.  **Learn by doing:** explain a concept, demonstrate it, then let the
    learner practise.
2.  **Progressive difficulty:** beginner to intermediate to advanced.
3.  **Practical relevance:** use business and workplace examples, not
    only abstract definitions.
4.  **Clear feedback:** explain why an answer is correct or incorrect.
5.  **Trust:** show real progress and transparent assessment rules.
6.  **Accessible by default:** readable typography, keyboard support,
    clear focus states, and responsive layouts.
7.  **Free-first launch:** keep the initial learning experience free.
    Design for future Pro capabilities without adding payment friction
    now.

------------------------------------------------------------------------

## 3. Learning catalogue

Create a data-driven catalogue. Initial subjects:

1.  Data Analytics Fundamentals
2.  Microsoft Excel
3.  SQL
4.  Power BI
5.  Python for Data Analysis
6.  Statistics
7.  Data Visualization
8.  Tableau
9.  Business Analytics
10. Data Analyst Interview Preparation

Each subject should support: - Beginner, Intermediate, and Advanced
levels. - Courses, modules, lessons, and learning objectives. -
Estimated lesson duration. - Examples and downloadable resources where
appropriate. - Topic quizzes and chapter assessments. - Practice
challenges. - Bookmarks and revision. - Completion and progress
tracking.

Do not put the entire curriculum in frontend components. Store course
content in the database or a structured content layer that can later be
managed through the admin interface.

### Lesson structure

A typical lesson should contain: 1. Learning objectives. 2.
Plain-language explanation. 3. Key terms. 4. Worked example. 5.
Practical business scenario. 6. Common mistakes. 7. Short knowledge
check. 8. Summary and next step.

Keep content accurate and useful. Do not invent software capabilities or
imply that browser simulations are identical to desktop applications.

------------------------------------------------------------------------

## 4. Quiz and assessment engine

Quizzes are a core product feature and must receive high implementation
priority.

### Supported question formats

-   Single-choice multiple choice.
-   Multiple-select.
-   True/false.
-   Scenario-based questions.
-   Query or formula output prediction.
-   Code interpretation.
-   Business case questions.

### Quiz experience

Implement: - Clear question number and progress indicator. - Answer
selection with keyboard-accessible controls. - Previous/next navigation
where the quiz mode permits it. - Optional timer configurable per
assessment. - Submit confirmation when appropriate. - Score, percentage,
and correct/incorrect breakdown. - Explanations for answers. -
Topic-level performance and weak-area feedback. - Retake support. -
Attempt history.

### Assessment integrity

-   Validate answers on the server.
-   Do not send answer keys to the browser before submission when the
    assessment requires protected answers.
-   Prevent duplicate XP awards for the same eligible event.
-   Persist attempts and results for authenticated learners.
-   Handle interrupted attempts and network failures gracefully.
-   Clearly distinguish practice quizzes from timed assessments.

------------------------------------------------------------------------

## 5. Practical learning environments

Build practical exercises in stages. Prefer safe, focused educational
simulations over pretending to reproduce full desktop software.

### Excel

-   Spreadsheet-like grid for learning exercises.
-   Formula challenges and guided examples.
-   Sorting, filtering, lookup, aggregation, and text/date exercises.
-   Pivot-table concepts and analysis scenarios.
-   Validate expected results safely.
-   Do not execute arbitrary macros, JavaScript, or untrusted workbook
    code.

### SQL

-   SQL editor with syntax highlighting.
-   Clearly described sample datasets and schemas.
-   Query execution against an isolated, read-only challenge database.
-   Result grid, execution status, and helpful error messages.
-   Challenge-specific validation, hints, and explanations.
-   Enforce query timeouts, row limits, statement restrictions, and
    resource limits.
-   Never run learner SQL against the application's production database.
-   Do not allow DDL, DML, privilege changes, extension loading, or
    arbitrary filesystem/network access.

### Power BI

-   DAX practice questions and exercises.
-   Data modelling and relationship scenarios.
-   Filter context and measure interpretation.
-   KPI and dashboard interpretation exercises.
-   Downloadable practice datasets where useful.
-   Be transparent that a web exercise is not full Power BI Desktop
    functionality.

### Python

-   Beginner-friendly Python and pandas exercises.
-   Code editor and expected-output challenges.
-   Execute code only in a separate, restricted sandbox.
-   Apply CPU, memory, execution-time, filesystem, and network
    restrictions.
-   Never execute untrusted learner code inside the main web server
    process.

------------------------------------------------------------------------

## 6. Student experience

### Main navigation

-   Home
-   Explore Courses
-   My Learning
-   Practice
-   Quizzes
-   Projects
-   AI Mentor
-   Interview Preparation
-   Achievements
-   Profile

Navigation must work on desktop and mobile. Use a compact,
understandable information architecture rather than placing every
feature at the same level.

### Dashboard

Show useful, real information: - Continue learning. - Enrolled
courses. - Course progress. - Completed lessons. - Recent quiz
results. - Learning streak. - XP and achievements. - Daily or weekly
learning goal. - Recommended next lesson. - Skills that need revision.

Empty states should explain what to do next. Never show fabricated
personal metrics for a new account.

### Projects

Provide guided, realistic projects such as: - Retail sales analysis. -
E-commerce order analysis. - Customer churn analysis. - Employee
performance analysis. - Sales and profitability dashboard. - Inventory
analysis. - End-to-end business reporting.

A project should include a business brief, dataset, tasks, expected
deliverables, hints, and a review rubric. Do not imply that an automated
score is a human review.

------------------------------------------------------------------------

## 7. AI learning assistant

The AI mentor may: - Explain concepts in simple language. - Explain SQL,
Excel formulas, DAX, and Python snippets. - Give hints without
immediately revealing a solution. - Explain quiz mistakes. - Generate
additional practice questions. - Recommend lessons based on recorded
learning performance.

### AI safety and reliability

-   Call AI providers only from server-side code.
-   Store credentials in environment variables.
-   Validate and limit request size.
-   Apply per-user rate limits and usage quotas.
-   Do not send secrets or unnecessary personal data to the model.
-   Treat uploaded files, lesson content, and user prompts as untrusted
    input.
-   Clearly label AI-generated explanations and encourage verification
    for important work.
-   Do not let AI responses directly execute SQL or code in privileged
    environments.
-   Handle provider errors, timeouts, and quota exhaustion gracefully.

------------------------------------------------------------------------

## 8. Gamification

Implement only meaningful, transparent gamification: - XP points. -
Daily learning streaks. - Achievement badges. - Skill levels. - Course
milestones. - Optional leaderboards. - Weekly learning goals.

Award XP through trusted server-side logic. Use idempotency keys or
unique event constraints so retries cannot award duplicate points.
Define rules for earning and reversing XP. Do not reward meaningless
repeated clicks.

------------------------------------------------------------------------

## 9. Admin and content management

Create role-protected admin tools for: - Course and category
management. - Module and lesson creation/editing. - Question and answer
management. - Quiz configuration. - Difficulty and topic tagging. -
Dataset and resource management. - Publishing and unpublishing
content. - User and role administration. - Learning activity overview. -
Announcements and basic platform configuration.

Use validation and audit important administrative changes. Never rely on
hiding an admin button as the only authorization check; enforce
permissions on the server and database.

------------------------------------------------------------------------

## 10. Visual design system

### Overall direction

Create an original premium learning product. Use the polish and
restraint associated with modern products such as Linear and Stripe,
while retaining the clarity of a dedicated educational application.

### Theme

Prefer a refined dark-first theme: - Deep navy application background. -
Slightly lighter charcoal surfaces. - Teal/cyan primary accent. - Blue
secondary accent. - Green for success states. - Amber for warnings. -
Subtle neutral borders.

Suggested starting tokens (adjust to the existing design system): -
Background: `#0B1020` - Surface: `#111827` - Elevated surface:
`#172033` - Primary accent: `#22C3C6` - Secondary accent: `#3B82F6` -
Success: `#22C55E` - Text primary: `#F8FAFC` - Text secondary:
`#94A3B8` - Border: `rgba(148, 163, 184, 0.16)`

### UI rules

-   Use a consistent spacing scale and typography system.
-   Keep content width readable.
-   Use cards intentionally; avoid excessive nested cards.
-   Use restrained shadows and gradients.
-   Use animation sparingly and respect reduced-motion preferences.
-   Provide hover, active, focus, disabled, loading, success, and error
    states.
-   Make quiz questions visually prominent and answer choices easy to
    distinguish.
-   Do not use low-contrast text.
-   Avoid excessive glassmorphism, neon effects, and decorative clutter.
-   Ensure layouts work at common desktop, tablet, and mobile widths.
-   Use real product copy, not generic filler such as "Lorem ipsum".

### Accessibility

-   Semantic HTML.
-   Keyboard-operable controls.
-   Visible focus indicators.
-   Form labels and accessible validation messages.
-   Sufficient contrast.
-   Alt text for meaningful images.
-   Do not communicate status using color alone.
-   Support reduced motion.

------------------------------------------------------------------------

## 11. Technical architecture

First inspect the current repository and preserve its established stack
unless there is a clear technical reason to change it.

Preferred stack for a new implementation: - Next.js App Router. - React
and TypeScript with strict mode. - Tailwind CSS. - shadcn/ui and Lucide
icons. - Supabase Auth, PostgreSQL, Storage, and Row Level Security. -
Zod for runtime validation. - React Hook Form for complex forms. -
TanStack Query where server-state caching is useful. - Recharts for
meaningful analytics. - Monaco Editor for code-editing experiences where
appropriate.

Prefer a modular monolith initially. Do not introduce microservices
without a demonstrated need.

### Suggested domain modules

-   identity
-   catalogue
-   learning
-   assessments
-   practice
-   projects
-   gamification
-   ai-mentor
-   administration
-   notifications

Keep business logic out of presentation components. Use clear service
and repository boundaries where they add value.

### Data model concepts

Design normalized tables/entities for: - profiles and roles - categories
and skills - courses, modules, lessons, and resources - enrollments and
lesson completions - quizzes, questions, options, and assessments - quiz
attempts and submitted answers - practice challenges, datasets, and
submissions - projects, tasks, and project submissions - bookmarks and
revision items - AI conversations, messages, and usage logs - XP events,
achievements, streaks, and leaderboard entries - interview questions and
attempts - certificates and public portfolios - notifications and
announcements - audit logs and feature flags - future plans,
subscriptions, and payment records

Use foreign keys, indexes, uniqueness constraints, timestamps, and
appropriate deletion behavior. Add migrations for schema changes. Avoid
storing sensitive data unnecessarily.

### Security requirements

-   Enable and test Row Level Security for user-owned records.
-   Enforce authorization on server-side actions and APIs.
-   Validate all input on the server.
-   Use secure session handling.
-   Keep service-role credentials server-only.
-   Apply rate limits to authentication-sensitive and expensive
    endpoints.
-   Avoid leaking stack traces or internal database errors to users.
-   Log security-relevant events without logging secrets.
-   Use isolated sandboxes for learner code execution.
-   Review file upload type, size, and access permissions.
-   Protect against SQL injection, XSS, CSRF where applicable, and
    insecure direct object references.

------------------------------------------------------------------------

## 12. Implementation workflow

For every substantial task, follow this workflow.

### Step 1 --- Understand

-   Read this instruction file.
-   Inspect relevant source files and existing patterns.
-   Identify dependencies and constraints.
-   Determine which user journey is affected.

### Step 2 --- Plan

-   State the intended outcome.
-   List files/modules likely to change.
-   Identify data, API, authorization, and UI implications.
-   Call out assumptions and risks.

### Step 3 --- Implement

-   Build reusable components where appropriate.
-   Keep TypeScript types accurate.
-   Add server-side validation.
-   Add loading, empty, error, and success states.
-   Keep responsive and accessible behavior.
-   Update migrations and seed data when needed.

### Step 4 --- Verify

Run the checks supported by the repository: - Lint. - Typecheck. - Unit
tests. - Integration tests for changed flows. - Production build.

Manually inspect the relevant route or flow when browser tooling is
available. Test both success and failure paths.

### Step 5 --- Report

At the end of the task, provide: - What changed. - Main files changed. -
Database or environment changes. - Tests/checks run and their results. -
Known limitations or follow-up work.

Never say "complete" if important checks failed or core functionality is
still mocked.

------------------------------------------------------------------------

## 13. Recommended build order

Implement in vertical slices so every phase leaves a usable application.

### Phase 0 --- Repository audit

-   Inspect the current project.
-   Document architecture and existing functionality.
-   Identify gaps and propose a safe implementation plan.

### Phase 1 --- Application foundation

-   Design tokens and reusable UI.
-   Public landing page.
-   Authentication and protected routes.
-   Student application shell and navigation.
-   Responsive layouts.

### Phase 2 --- Learning catalogue

-   Course categories.
-   Course detail pages.
-   Modules and lessons.
-   Enrollments and lesson completion.
-   Continue-learning experience.

### Phase 3 --- Quiz engine

-   Quiz data model.
-   Question rendering.
-   Navigation and submission.
-   Server-side scoring.
-   Explanations and attempt history.
-   Progress integration.

### Phase 4 --- Practice

-   Excel exercises.
-   SQL challenges using an isolated execution environment.
-   DAX and Power BI exercises.
-   Python exercises using a restricted sandbox.

### Phase 5 --- Projects and career preparation

-   Guided projects and datasets.
-   Interview question bank.
-   Portfolio pages.

### Phase 6 --- AI and motivation

-   AI mentor with usage controls.
-   XP, streaks, and achievements.
-   Personalized recommendations based on real learning data.

### Phase 7 --- Administration and launch readiness

-   Admin content management.
-   Security and accessibility review.
-   Performance optimization.
-   Automated test coverage.
-   Deployment and monitoring documentation.

Do not attempt all phases in one uncontrolled code-generation pass.
Finish and verify each vertical slice before expanding scope.

------------------------------------------------------------------------

## 14. Definition of done

A feature is done only when: - The intended user journey works end to
end. - UI is responsive and accessible. - Inputs are validated. -
Permissions are enforced server-side. - Loading, empty, error, and
success states exist. - Data persists when persistence is expected. -
Relevant tests pass. - No important console, type, lint, or build errors
remain. - Documentation and environment examples are updated where
needed. - Any remaining limitation is explicitly reported.

------------------------------------------------------------------------

## 15. First instruction when opening this repository

Do not immediately start generating pages.

First inspect the repository and report: 1. Current framework and
package manager. 2. Existing routes and major components. 3. Existing
database/authentication setup. 4. Current design system. 5. What is
already implemented and what is missing. 6. The safest phased plan to
turn the current codebase into this product.

Then begin with the highest-priority incomplete vertical slice. Preserve
existing work and ask before destructive migrations or broad rewrites.
