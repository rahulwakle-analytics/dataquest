# Architecture

Analyst Forge is a modular monolith: one Next.js App Router application backed by Supabase (Postgres, Auth,
Storage, Row Level Security). Practice engines run in the learner's browser.

## Layers

| Layer | Where | Notes |
|---|---|---|
| Routes | `src/app` | `(marketing)` landing pages, `(auth)` sign-in flows, `(app)` the learning app with the sidebar shell |
| Domain logic | `src/lib/<module>` | `auth`, `catalog`, `learning`, `quiz`, `content` (Zod schemas), `supabase` (clients) |
| UI | `src/components` | `ui/` primitives, `shell/`, `catalog/`, `lesson/`, `quiz/`, `practice/` |
| Database | `supabase/migrations` | Schema, RLS policies and SECURITY DEFINER functions |
| Seed curriculum | `content/` → `supabase/seed.sql` | Compiled by `npm run seed:build`; validated with the app's Zod schemas |

## Data model (main tables)

- **Identity:** `profiles` (role `learner`/`editor`/`admin`, plan `free`/`pro`, XP, streak, goals)
- **Catalogue:** `subjects` → `courses` (level) → `modules` → `lessons` (`content` JSON), `resources`
- **Assessment:** `questions` + `question_options` (answer key), `quizzes` (topic/chapter/final, timer, feedback mode), `quiz_questions`
- **Learner records:** `enrollments`, `lesson_progress`, `bookmarks` (bookmark/revision lists), `quiz_attempts`, `quiz_attempt_answers`, `challenge_solves`
- **Gamification:** `xp_events` (unique per user + source), `achievements`, `user_achievements`, `activity_events`
- **Operations:** `audit_logs`, `announcements`, `ai_usage`

## Security model

- Published content is world-readable; drafts and writes are staff-only (RLS + `is_staff()`).
- Learners can never read `question_options.is_correct` or explanations directly. Quizzes are served by
  `start_quiz_attempt()` without the key; `answer_question()` and `submit_quiz_attempt()` grade on the server.
- XP, streaks, completions and badges are written only by SECURITY DEFINER functions. Every XP grant goes
  through `_award_xp()`, which is idempotent thanks to `unique (user_id, source_type, source_id)`.
- A lesson with a topic quiz completes only when that quiz is passed, so XP rewards understanding, not clicks.
- Learners cannot update `role`, `plan`, `xp` or streak columns (column-level grants).
- Role changes go through `admin_update_user()`, which writes an `audit_logs` row.
- The service-role key is used only in server code, after `requireStaff()`/`requireAdmin()`.
- `tests/integration` exercises all of the above against a real local Supabase stack.

## Practice engines

SQL (DuckDB-WASM), Excel (own formula engine) and Python (Pyodide) all execute in the learner's browser, so
learner code never runs on the server or against the application database. See `docs/DEVELOPMENT.md`.

## Local development

```bash
npm install
npx supabase start          # Docker required; applies migrations and seed.sql
cp .env.example .env.local  # fill in the URL and keys printed by `supabase start`
npm run dev
```

Make yourself an admin locally: `update profiles set role = 'admin' where id = '<your user id>';`

## AI mentor

- `POST /api/mentor` (`src/app/api/mentor/route.ts`) is the only place the model is called. Checks run in order: `ANTHROPIC_API_KEY` present, same-origin request, signed-in session, Zod input validation (4,000 characters max), a burst limit of 6 messages per minute, then the atomic daily quota `consume_ai_quota` (25 per day free, 200 for Pro or staff).
- Conversation history is read from `ai_messages` on the server, never from the browser. Learners can read and delete their own conversations but cannot insert messages, so they cannot plant fake assistant turns.
- Model: `claude-opus-5-5` by default (override with `ANTHROPIC_MODEL`), medium effort, streamed, with server-side refusal fallbacks enabled (`fallbacks: "default"`). Users are identified to Anthropic only by a salted hash.
- When the key is missing, the Mentor page explains that the feature is off and lesson pages hide the "Ask the AI mentor" link.
- E2E tests run against `tests/e2e/mock-anthropic.mjs` (start it, then run the app with `ANTHROPIC_API_KEY=test-key ANTHROPIC_BASE_URL=http://127.0.0.1:4010` and set `MOCK_ANTHROPIC_LOG=/tmp/mock-anthropic.jsonl` for Playwright).
