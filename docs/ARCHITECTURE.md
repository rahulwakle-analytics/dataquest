# Architecture

DataQuest is a modular monolith: one Next.js App Router application backed by Supabase (Postgres, Auth,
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
