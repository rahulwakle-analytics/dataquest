-- DataQuest core schema: learners, learning content, quizzes, practice challenges, gamification.
--
-- Security model
--   * Published content is world-readable through RLS. Staff (editor/admin) manage content through
--     server routes that verify the role and use the service key; RLS write policies for staff are
--     kept as defence in depth.
--   * Quiz questions and answer keys are NOT directly readable. Learners get questions through
--     start_quiz_attempt() (no answer key) and correctness only after answering or submitting.
--   * XP, streaks, achievements and completion records are written only by SECURITY DEFINER
--     functions, never by direct inserts, and every XP grant is unique per (user, source).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------------------------
create type public.app_role as enum ('learner', 'editor', 'admin');
create type public.plan_tier as enum ('free', 'pro');
create type public.skill_level as enum ('beginner', 'intermediate', 'advanced');
create type public.question_type as enum (
  'single', 'multiple', 'true_false', 'scenario', 'output_prediction', 'code_interpretation', 'business_case'
);
create type public.quiz_kind as enum ('topic', 'chapter', 'final', 'practice', 'interview');
create type public.feedback_mode as enum ('instant', 'end');
create type public.challenge_engine as enum ('sql', 'excel', 'python', 'powerbi');
create type public.difficulty as enum ('easy', 'medium', 'hard');

-- ---------------------------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Learner' check (char_length(display_name) between 1 and 60),
  username text unique check (username ~ '^[a-z0-9_]{3,24}$'),
  avatar_url text,
  bio text check (char_length(bio) <= 280),
  role public.app_role not null default 'learner',
  plan public.plan_tier not null default 'free',
  xp integer not null default 0 check (xp >= 0),
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_active_date date,
  daily_goal_xp integer not null default 50 check (daily_goal_xp between 10 and 1000),
  weekly_goal_lessons integer not null default 5 check (weekly_goal_lessons between 1 and 50),
  timezone text not null default 'UTC',
  leaderboard_opt_in boolean not null default true,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

create or replace function public.current_role_is(roles public.app_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = any (roles) and not p.is_suspended);
$$;
create or replace function public.is_staff() returns boolean
language sql stable as $$ select public.current_role_is(array['editor', 'admin']::public.app_role[]); $$;
create or replace function public.is_admin() returns boolean
language sql stable as $$ select public.current_role_is(array['admin']::public.app_role[]); $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1), 'Learner'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------------------------
-- Learning content
-- ---------------------------------------------------------------------------------------------
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  icon text not null default 'book',
  accent text not null default 'teal',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  summary text not null default '',
  description text not null default '',
  level public.skill_level not null,
  estimated_minutes integer not null default 60 check (estimated_minutes > 0),
  sort_order integer not null default 0,
  is_pro boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, slug)
);
create index on public.courses (subject_id, sort_order);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  summary text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, slug)
);
create index on public.modules (course_id, sort_order);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  summary text not null default '',
  -- Structured lesson body, validated by the application's Zod schema (src/lib/content/schema.ts).
  content jsonb not null default '{}'::jsonb,
  estimated_minutes integer not null default 10 check (estimated_minutes > 0),
  xp_reward integer not null default 20 check (xp_reward between 0 and 500),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, slug)
);
create index on public.lessons (module_id, sort_order);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects (id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  description text not null default '',
  kind text not null default 'dataset' check (kind in ('dataset', 'document', 'template', 'other')),
  -- Either a path inside the public "resources" storage bucket or a site-relative URL.
  storage_path text,
  url text,
  file_type text,
  size_bytes bigint,
  meta jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (storage_path is not null or url is not null)
);

-- Questions and answer keys -------------------------------------------------------------------
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete set null,
  topic text not null,
  difficulty public.difficulty not null default 'medium',
  type public.question_type not null default 'single',
  prompt text not null check (char_length(prompt) between 3 and 4000),
  context text,
  code text,
  code_language text,
  explanation text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.questions (subject_id, topic);

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 1000),
  is_correct boolean not null default false,
  -- Why this option is right or wrong; shown after answering.
  rationale text,
  sort_order integer not null default 0
);
create index on public.question_options (question_id, sort_order);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  course_id uuid references public.courses (id) on delete cascade,
  module_id uuid references public.modules (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  description text not null default '',
  kind public.quiz_kind not null default 'topic',
  difficulty public.difficulty not null default 'medium',
  time_limit_seconds integer check (time_limit_seconds is null or time_limit_seconds between 30 and 10800),
  pass_percent integer not null default 70 check (pass_percent between 1 and 100),
  feedback_mode public.feedback_mode not null default 'end',
  shuffle_questions boolean not null default false,
  xp_reward integer not null default 30 check (xp_reward between 0 and 1000),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.quizzes (subject_id, kind);

create table public.quiz_questions (
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  sort_order integer not null default 0,
  points integer not null default 1 check (points between 1 and 10),
  primary key (quiz_id, question_id)
);

-- Practice challenges (SQL / Excel / Python / Power BI). The payload holds the engine-specific
-- spec (sheet, setup code, reference solution, hints) validated by the app's Zod schemas.
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects (id) on delete set null,
  engine public.challenge_engine not null,
  slug text not null check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  difficulty public.difficulty not null default 'easy',
  topics text[] not null default '{}',
  xp_reward integer not null default 10 check (xp_reward between 0 and 500),
  payload jsonb not null,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (engine, slug)
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  icon text not null default 'award',
  metric text not null check (metric in ('lessons_completed', 'quizzes_passed', 'perfect_quizzes', 'challenges_solved', 'xp', 'streak', 'courses_completed', 'subjects_started')),
  threshold integer not null check (threshold > 0),
  xp_reward integer not null default 25,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['subjects', 'courses', 'modules', 'lessons', 'resources', 'questions', 'quizzes', 'challenges']
  loop
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------------------------
-- Learner data
-- ---------------------------------------------------------------------------------------------
create table public.enrollments (
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  last_lesson_id uuid references public.lessons (id) on delete set null,
  last_accessed_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, course_id)
);

create table public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, lesson_id)
);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  list text not null default 'bookmark' check (list in ('bookmark', 'revision')),
  entity_type text not null check (entity_type in ('lesson', 'question', 'challenge')),
  entity_id uuid not null,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  unique (user_id, list, entity_type, entity_id)
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  question_order uuid[] not null,
  started_at timestamptz not null default now(),
  deadline_at timestamptz,
  submitted_at timestamptz,
  score integer,
  max_score integer,
  accuracy numeric(5, 2),
  passed boolean
);
create index on public.quiz_attempts (user_id, started_at desc);

create table public.quiz_attempt_answers (
  attempt_id uuid not null references public.quiz_attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  selected_option_ids uuid[] not null default '{}',
  is_correct boolean,
  points_awarded integer not null default 0,
  locked boolean not null default false,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

create table public.challenge_solves (
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge_id uuid not null references public.challenges (id) on delete cascade,
  solved_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);

create table public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  source_type text not null check (source_type in ('lesson', 'quiz', 'challenge', 'course', 'achievement', 'streak')),
  source_id text not null,
  subject_id uuid references public.subjects (id) on delete set null,
  amount integer not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, source_type, source_id)
);
create index on public.xp_events (created_at);
create index on public.xp_events (user_id, created_at desc);

create table public.user_achievements (
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table public.activity_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  title text not null,
  href text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.activity_events (user_id, created_at desc);

create table public.ai_usage (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  requests integer not null default 0,
  primary key (user_id, day)
);

-- ---------------------------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.resources enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.challenges enable row level security;
alter table public.achievements enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.bookmarks enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempt_answers enable row level security;
alter table public.challenge_solves enable row level security;
alter table public.xp_events enable row level security;
alter table public.user_achievements enable row level security;
alter table public.activity_events enable row level security;
alter table public.ai_usage enable row level security;

-- Profiles: a learner reads and edits their own profile; staff read all. Sensitive columns are
-- protected by column grants below, so a learner cannot change their role, plan or XP.
create policy profiles_select_own on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (display_name, username, avatar_url, bio, daily_goal_xp, weekly_goal_lessons, timezone, leaderboard_opt_in)
  on public.profiles to authenticated;
revoke insert, delete on public.profiles from anon, authenticated;

-- Published content is public; staff see drafts and can write.
do $$
declare t text;
begin
  foreach t in array array['subjects', 'courses', 'modules', 'lessons', 'resources', 'quizzes', 'challenges']
  loop
    execute format('create policy %I_read on public.%I for select using (is_published or public.is_staff())', t, t);
    execute format('create policy %I_staff_write on public.%I for all using (public.is_staff()) with check (public.is_staff())', t, t);
    execute format('revoke insert, update, delete on public.%I from anon', t);
  end loop;
end $$;
create policy achievements_read on public.achievements for select using (true);
create policy achievements_admin_write on public.achievements for all using (public.is_admin()) with check (public.is_admin());
revoke insert, update, delete on public.achievements from anon;

-- Answer keys: no direct access for learners at all. Staff only.
revoke all on public.questions, public.question_options, public.quiz_questions from anon, authenticated;
grant select, insert, update, delete on public.questions, public.question_options, public.quiz_questions to authenticated;
create policy questions_staff on public.questions for all using (public.is_staff()) with check (public.is_staff());
create policy question_options_staff on public.question_options for all using (public.is_staff()) with check (public.is_staff());
create policy quiz_questions_staff on public.quiz_questions for all using (public.is_staff()) with check (public.is_staff());

-- Learner-owned rows.
create policy enrollments_own_read on public.enrollments for select using (user_id = auth.uid() or public.is_staff());
create policy enrollments_own_insert on public.enrollments for insert with check (user_id = auth.uid());
create policy enrollments_own_delete on public.enrollments for delete using (user_id = auth.uid());
revoke update on public.enrollments from anon, authenticated;

create policy lesson_progress_own on public.lesson_progress for select using (user_id = auth.uid() or public.is_staff());
revoke insert, update, delete on public.lesson_progress from anon, authenticated;

create policy bookmarks_own_read on public.bookmarks for select using (user_id = auth.uid());
create policy bookmarks_own_insert on public.bookmarks for insert with check (user_id = auth.uid());
create policy bookmarks_own_update on public.bookmarks for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy bookmarks_own_delete on public.bookmarks for delete using (user_id = auth.uid());

create policy quiz_attempts_own on public.quiz_attempts for select using (user_id = auth.uid() or public.is_staff());
revoke insert, update, delete on public.quiz_attempts from anon, authenticated;
-- Answers are readable only once the attempt is submitted (otherwise is_correct would leak).
create policy quiz_attempt_answers_own on public.quiz_attempt_answers for select using (
  exists (select 1 from public.quiz_attempts a where a.id = attempt_id and (a.user_id = auth.uid() or public.is_staff()) and a.submitted_at is not null)
);
revoke insert, update, delete on public.quiz_attempt_answers from anon, authenticated;

create policy challenge_solves_own on public.challenge_solves for select using (user_id = auth.uid() or public.is_staff());
revoke insert, update, delete on public.challenge_solves from anon, authenticated;
create policy xp_events_own on public.xp_events for select using (user_id = auth.uid() or public.is_staff());
revoke insert, update, delete on public.xp_events from anon, authenticated;
create policy user_achievements_own on public.user_achievements for select using (user_id = auth.uid() or public.is_staff());
revoke insert, update, delete on public.user_achievements from anon, authenticated;
create policy activity_own on public.activity_events for select using (user_id = auth.uid() or public.is_staff());
revoke insert, update, delete on public.activity_events from anon, authenticated;
create policy ai_usage_own on public.ai_usage for select using (user_id = auth.uid());
revoke insert, update, delete on public.ai_usage from anon, authenticated;

-- Anonymous visitors never read learner tables.
revoke all on public.profiles, public.enrollments, public.lesson_progress, public.bookmarks, public.quiz_attempts,
  public.quiz_attempt_answers, public.challenge_solves, public.xp_events, public.user_achievements,
  public.activity_events, public.ai_usage from anon;

-- ---------------------------------------------------------------------------------------------
-- Storage: public bucket for datasets and resources, written by staff only.
-- ---------------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('resources', 'resources', true) on conflict (id) do nothing;
create policy resources_bucket_read on storage.objects for select using (bucket_id = 'resources');
create policy resources_bucket_staff_insert on storage.objects for insert with check (bucket_id = 'resources' and public.is_staff());
create policy resources_bucket_staff_update on storage.objects for update using (bucket_id = 'resources' and public.is_staff());
create policy resources_bucket_staff_delete on storage.objects for delete using (bucket_id = 'resources' and public.is_staff());

-- Learners cannot read quiz_questions (it would reveal which questions are in a quiz before an
-- attempt), so the published question count is kept on the quiz itself.
alter table public.quizzes add column question_count integer not null default 0;
create or replace function public.sync_quiz_question_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.quizzes q set question_count = (select count(*) from public.quiz_questions qq where qq.quiz_id = q.id)
   where q.id in (select coalesce(new.quiz_id, old.quiz_id));
  return null;
end $$;
create trigger quiz_questions_count after insert or delete or update on public.quiz_questions
  for each row execute function public.sync_quiz_question_count();
