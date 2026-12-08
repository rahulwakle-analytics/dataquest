-- Trusted server-side logic: progress, quiz attempts and grading, XP, streaks, achievements,
-- leaderboards, AI quotas and admin actions. Every function that writes learner data is
-- SECURITY DEFINER, derives the user from auth.uid() and never trusts a user id argument.

-- ---------------------------------------------------------------------------------------------
-- Admin support tables
-- ---------------------------------------------------------------------------------------------
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.audit_logs (created_at desc);
alter table public.audit_logs enable row level security;
create policy audit_logs_admin_read on public.audit_logs for select using (public.is_admin());
revoke insert, update, delete on public.audit_logs from anon, authenticated;
revoke all on public.audit_logs from anon;

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 3 and 2000),
  href text,
  is_published boolean not null default false,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
create policy announcements_read on public.announcements for select using (
  (is_published and starts_at <= now() and (ends_at is null or ends_at > now())) or public.is_staff()
);
create policy announcements_staff_write on public.announcements for all using (public.is_staff()) with check (public.is_staff());
revoke insert, update, delete on public.announcements from anon;

-- ---------------------------------------------------------------------------------------------
-- Internal helpers (not callable by clients)
-- ---------------------------------------------------------------------------------------------
create or replace function public._require_user() returns uuid
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Sign in required' using errcode = '28000';
  end if;
  if exists (select 1 from public.profiles where id = uid and is_suspended) then
    raise exception 'Account suspended' using errcode = '42501';
  end if;
  return uid;
end $$;

create or replace function public._log_activity(p_user uuid, p_kind text, p_title text, p_href text, p_meta jsonb default '{}'::jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.activity_events (user_id, kind, title, href, meta) values (p_user, p_kind, p_title, p_href, coalesce(p_meta, '{}'::jsonb));
$$;

-- Counts a day toward the streak in the learner's own timezone. Only called on meaningful
-- learning events (lesson completed, quiz submitted, challenge solved).
create or replace function public._touch_streak(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  tz text;
  today date;
  last date;
begin
  select coalesce(nullif(timezone, ''), 'UTC'), last_active_date into tz, last from public.profiles where id = p_user for update;
  begin
    today := (now() at time zone tz)::date;
  exception when others then
    today := (now() at time zone 'UTC')::date;
  end;
  if last = today then
    return;
  end if;
  update public.profiles
     set current_streak = case when last = today - 1 then current_streak + 1 else 1 end,
         longest_streak = greatest(longest_streak, case when last = today - 1 then current_streak + 1 else 1 end),
         last_active_date = today
   where id = p_user;
end $$;

-- Grants XP once per (user, source). Returns the amount actually granted (0 when already granted).
create or replace function public._award_xp(p_user uuid, p_source_type text, p_source_id text, p_amount integer, p_subject uuid default null)
returns integer language plpgsql security definer set search_path = public as $$
declare inserted integer;
begin
  if p_amount is null or p_amount <= 0 then
    return 0;
  end if;
  insert into public.xp_events (user_id, source_type, source_id, amount, subject_id)
  values (p_user, p_source_type, p_source_id, p_amount, p_subject)
  on conflict (user_id, source_type, source_id) do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then
    return 0;
  end if;
  update public.profiles set xp = xp + p_amount where id = p_user;
  return p_amount;
end $$;

create or replace function public._user_metrics(p_user uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'lessons_completed', (select count(*) from public.lesson_progress where user_id = p_user and completed_at is not null),
    'quizzes_passed', (select count(distinct quiz_id) from public.quiz_attempts where user_id = p_user and passed),
    'perfect_quizzes', (select count(distinct quiz_id) from public.quiz_attempts where user_id = p_user and submitted_at is not null and score = max_score and max_score > 0),
    'challenges_solved', (select count(*) from public.challenge_solves where user_id = p_user),
    'xp', (select xp from public.profiles where id = p_user),
    'streak', (select longest_streak from public.profiles where id = p_user),
    'courses_completed', (select count(*) from public.enrollments where user_id = p_user and completed_at is not null),
    'subjects_started', (select count(distinct c.subject_id) from public.enrollments e join public.courses c on c.id = e.course_id where e.user_id = p_user)
  );
$$;

-- Awards newly earned badges and their bonus XP. Returns the badges earned by this call.
create or replace function public._evaluate_achievements(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  m jsonb;
  a record;
  earned jsonb := '[]'::jsonb;
  n integer;
begin
  -- Two passes: achievement XP can unlock an XP-threshold badge.
  for pass in 1..2 loop
    m := public._user_metrics(p_user);
    for a in
      select * from public.achievements ach
       where not exists (select 1 from public.user_achievements ua where ua.user_id = p_user and ua.achievement_id = ach.id)
         and coalesce((m ->> ach.metric)::integer, 0) >= ach.threshold
       order by ach.sort_order
    loop
      insert into public.user_achievements (user_id, achievement_id) values (p_user, a.id) on conflict do nothing;
      get diagnostics n = row_count;
      if n > 0 then
        perform public._award_xp(p_user, 'achievement', a.id::text, a.xp_reward);
        perform public._log_activity(p_user, 'achievement', 'Earned the ' || a.name || ' badge', '/achievements', jsonb_build_object('slug', a.slug));
        earned := earned || jsonb_build_object('slug', a.slug, 'name', a.name, 'icon', a.icon, 'xp', a.xp_reward);
      end if;
    end loop;
  end loop;
  return earned;
end $$;

-- ---------------------------------------------------------------------------------------------
-- Lessons and courses
-- ---------------------------------------------------------------------------------------------
create or replace function public.track_lesson_visit(p_lesson_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := public._require_user();
  cid uuid;
begin
  select m.course_id into cid
    from public.lessons l join public.modules m on m.id = l.module_id
   where l.id = p_lesson_id and l.is_published;
  if cid is null then
    raise exception 'Lesson not found' using errcode = 'P0002';
  end if;
  insert into public.enrollments (user_id, course_id, last_lesson_id)
  values (uid, cid, p_lesson_id)
  on conflict (user_id, course_id) do update set last_lesson_id = excluded.last_lesson_id, last_accessed_at = now();
  insert into public.lesson_progress (user_id, lesson_id) values (uid, p_lesson_id) on conflict do nothing;
end $$;

create or replace function public._complete_lesson(uid uuid, p_lesson_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  les record;
  was_complete boolean;
  xp integer := 0;
  course_xp integer := 0;
  remaining integer;
  course_done boolean := false;
  badges jsonb;
begin
  select l.id, l.title, l.slug, l.xp_reward, m.course_id, c.subject_id, c.title as course_title, c.slug as course_slug, s.slug as subject_slug
    into les
    from public.lessons l
    join public.modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    join public.subjects s on s.id = c.subject_id
   where l.id = p_lesson_id and l.is_published;
  if les.id is null then
    raise exception 'Lesson not found' using errcode = 'P0002';
  end if;

  insert into public.enrollments (user_id, course_id, last_lesson_id) values (uid, les.course_id, p_lesson_id)
  on conflict (user_id, course_id) do update set last_lesson_id = excluded.last_lesson_id, last_accessed_at = now();
  insert into public.lesson_progress (user_id, lesson_id) values (uid, p_lesson_id) on conflict do nothing;
  select completed_at is not null into was_complete from public.lesson_progress where user_id = uid and lesson_id = p_lesson_id for update;
  if not was_complete then
    update public.lesson_progress set completed_at = now() where user_id = uid and lesson_id = p_lesson_id;
    xp := public._award_xp(uid, 'lesson', p_lesson_id::text, les.xp_reward, les.subject_id);
    perform public._log_activity(uid, 'lesson_completed', 'Completed ' || les.title, '/courses/' || les.subject_slug || '/' || les.course_slug || '/' || les.slug);
  end if;
  perform public._touch_streak(uid);

  select count(*) into remaining
    from public.lessons l join public.modules m on m.id = l.module_id
   where m.course_id = les.course_id and l.is_published and m.is_published
     and not exists (select 1 from public.lesson_progress lp where lp.user_id = uid and lp.lesson_id = l.id and lp.completed_at is not null);
  if remaining = 0 then
    update public.enrollments set completed_at = coalesce(completed_at, now()) where user_id = uid and course_id = les.course_id;
    course_xp := public._award_xp(uid, 'course', les.course_id::text, 100, les.subject_id);
    if course_xp > 0 then
      course_done := true;
      perform public._log_activity(uid, 'course_completed', 'Finished the course ' || les.course_title, '/courses/' || les.subject_slug || '/' || les.course_slug);
    end if;
  end if;

  badges := public._evaluate_achievements(uid);
  return jsonb_build_object('xp_awarded', xp + course_xp, 'already_completed', was_complete, 'course_completed', course_done, 'achievements', badges);
end $$;

-- A lesson with a topic quiz is completed by passing that quiz (see submit_quiz_attempt), so XP
-- rewards understanding rather than a click. Lessons without a quiz can be marked complete here.
create or replace function public.complete_lesson(p_lesson_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := public._require_user();
begin
  if exists (select 1 from public.quizzes q where q.lesson_id = p_lesson_id and q.kind = 'topic' and q.is_published)
     and not exists (select 1 from public.quiz_attempts a join public.quizzes q on q.id = a.quiz_id
                      where a.user_id = uid and q.lesson_id = p_lesson_id and q.kind = 'topic' and a.passed) then
    raise exception 'Pass this lesson''s topic quiz to complete it' using errcode = '22023';
  end if;
  return public._complete_lesson(uid, p_lesson_id);
end $$;

-- ---------------------------------------------------------------------------------------------
-- Quiz engine
-- ---------------------------------------------------------------------------------------------
create or replace function public._quiz_question_payload(p_question_ids uuid[]) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', q.id, 'type', q.type, 'topic', q.topic, 'difficulty', q.difficulty, 'prompt', q.prompt,
           'context', q.context, 'code', q.code, 'code_language', q.code_language,
           'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label) order by o.sort_order, o.id)
                         from public.question_options o where o.question_id = q.id)
         ) order by array_position(p_question_ids, q.id)), '[]'::jsonb)
    from public.questions q where q.id = any (p_question_ids);
$$;

create or replace function public._grade(p_question_id uuid, p_selected uuid[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(array_length(p_selected, 1), 0) > 0
     and not exists (
       -- symmetric difference between the selected and the correct options must be empty
       (select id from public.question_options where question_id = p_question_id and is_correct
        except select unnest(p_selected))
       union all
       (select unnest(p_selected)
        except select id from public.question_options where question_id = p_question_id and is_correct)
     );
$$;

create or replace function public._question_feedback(p_question_id uuid, p_selected uuid[]) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'question_id', q.id,
    'is_correct', public._grade(q.id, p_selected),
    'selected_option_ids', to_jsonb(coalesce(p_selected, '{}')),
    'correct_option_ids', (select coalesce(jsonb_agg(o.id order by o.sort_order), '[]'::jsonb) from public.question_options o where o.question_id = q.id and o.is_correct),
    'explanation', q.explanation,
    'rationales', (select coalesce(jsonb_object_agg(o.id, o.rationale) filter (where o.rationale is not null), '{}'::jsonb) from public.question_options o where o.question_id = q.id)
  )
  from public.questions q where q.id = p_question_id;
$$;

-- Starts (or resumes) an attempt. Returns questions without the answer key.
create or replace function public.start_quiz_attempt(p_quiz_id uuid, p_force_new boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := public._require_user();
  qz record;
  att record;
  ids uuid[];
  answered jsonb;
begin
  select * into qz from public.quizzes where id = p_quiz_id and is_published;
  if qz.id is null then
    raise exception 'Quiz not found' using errcode = 'P0002';
  end if;

  -- "Retake" discards the unfinished attempt; otherwise resume one that is still within its time
  -- limit (handles refreshes and dropped connections).
  if p_force_new then
    delete from public.quiz_attempts where user_id = uid and quiz_id = p_quiz_id and submitted_at is null;
  end if;
  select * into att from public.quiz_attempts
   where user_id = uid and quiz_id = p_quiz_id and submitted_at is null and (deadline_at is null or deadline_at > now())
   order by started_at desc limit 1;

  if att.id is null then
    select array_agg(qq.question_id order by case when qz.shuffle_questions then random() else qq.sort_order end)
      into ids
      from public.quiz_questions qq join public.questions q on q.id = qq.question_id
     where qq.quiz_id = p_quiz_id and q.is_published;
    if ids is null then
      raise exception 'This quiz has no questions yet' using errcode = 'P0002';
    end if;
    insert into public.quiz_attempts (user_id, quiz_id, question_order, deadline_at)
    values (uid, p_quiz_id, ids, case when qz.time_limit_seconds is null then null else now() + make_interval(secs => qz.time_limit_seconds) end)
    returning * into att;
  end if;

  -- Previously saved answers. In instant mode, locked answers come back with their feedback.
  select coalesce(jsonb_agg(
           case when a.locked then public._question_feedback(a.question_id, a.selected_option_ids)
                else jsonb_build_object('question_id', a.question_id, 'selected_option_ids', to_jsonb(a.selected_option_ids)) end), '[]'::jsonb)
    into answered
    from public.quiz_attempt_answers a where a.attempt_id = att.id;

  return jsonb_build_object(
    'attempt_id', att.id,
    'started_at', att.started_at,
    'deadline_at', att.deadline_at,
    'server_now', now(),
    'quiz', jsonb_build_object('id', qz.id, 'slug', qz.slug, 'title', qz.title, 'kind', qz.kind, 'feedback_mode', qz.feedback_mode,
                               'pass_percent', qz.pass_percent, 'time_limit_seconds', qz.time_limit_seconds, 'xp_reward', qz.xp_reward),
    'questions', public._quiz_question_payload(att.question_order),
    'answers', answered
  );
end $$;

-- Saves an answer. In instant-feedback quizzes the answer is locked and graded immediately.
create or replace function public.answer_question(p_attempt_id uuid, p_question_id uuid, p_option_ids uuid[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := public._require_user();
  att record;
  mode public.feedback_mode;
  qtype public.question_type;
  existing record;
  clean uuid[];
begin
  select a.*, q.feedback_mode into att
    from public.quiz_attempts a join public.quizzes q on q.id = a.quiz_id
   where a.id = p_attempt_id and a.user_id = uid;
  if att.id is null then
    raise exception 'Attempt not found' using errcode = 'P0002';
  end if;
  mode := att.feedback_mode;
  if att.submitted_at is not null then
    raise exception 'This attempt has already been submitted' using errcode = '22023';
  end if;
  if att.deadline_at is not null and now() > att.deadline_at + interval '5 seconds' then
    raise exception 'Time is up for this attempt' using errcode = '22023';
  end if;
  if not (p_question_id = any (att.question_order)) then
    raise exception 'Question is not part of this attempt' using errcode = '22023';
  end if;

  -- Keep only options that belong to this question.
  select coalesce(array_agg(id), '{}') into clean from public.question_options where question_id = p_question_id and id = any (coalesce(p_option_ids, '{}'));
  select type into qtype from public.questions where id = p_question_id;
  if qtype <> 'multiple' and coalesce(array_length(clean, 1), 0) > 1 then
    raise exception 'Choose one answer for this question' using errcode = '22023';
  end if;

  select * into existing from public.quiz_attempt_answers where attempt_id = p_attempt_id and question_id = p_question_id;
  if existing.locked then
    return public._question_feedback(p_question_id, existing.selected_option_ids) || jsonb_build_object('locked', true);
  end if;

  insert into public.quiz_attempt_answers (attempt_id, question_id, selected_option_ids, locked, answered_at)
  values (p_attempt_id, p_question_id, clean, mode = 'instant' and coalesce(array_length(clean, 1), 0) > 0, now())
  on conflict (attempt_id, question_id) do update
    set selected_option_ids = excluded.selected_option_ids, locked = excluded.locked, answered_at = now();

  if mode = 'instant' and coalesce(array_length(clean, 1), 0) > 0 then
    return public._question_feedback(p_question_id, clean) || jsonb_build_object('locked', true);
  end if;
  return jsonb_build_object('question_id', p_question_id, 'saved', true, 'locked', false);
end $$;

create or replace function public._attempt_result(p_attempt_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'attempt_id', a.id,
    'quiz', jsonb_build_object('id', q.id, 'slug', q.slug, 'title', q.title, 'kind', q.kind, 'pass_percent', q.pass_percent),
    'started_at', a.started_at,
    'submitted_at', a.submitted_at,
    'score', a.score,
    'max_score', a.max_score,
    'accuracy', a.accuracy,
    'passed', a.passed,
    'questions', public._quiz_question_payload(a.question_order),
    'feedback', (select coalesce(jsonb_agg(public._question_feedback(qid, coalesce(ans.selected_option_ids, '{}')) order by ord), '[]'::jsonb)
                   from unnest(a.question_order) with ordinality as u(qid, ord)
                   left join public.quiz_attempt_answers ans on ans.attempt_id = a.id and ans.question_id = u.qid),
    'topics', (select coalesce(jsonb_agg(t order by (t ->> 'accuracy')::numeric), '[]'::jsonb) from (
                 select jsonb_build_object('topic', qs.topic, 'correct', count(*) filter (where ans.is_correct), 'total', count(*),
                                           'accuracy', round(100.0 * count(*) filter (where ans.is_correct) / count(*), 0),
                                           'lesson_id', (array_agg(qs.lesson_id) filter (where qs.lesson_id is not null))[1]) as t
                   from unnest(a.question_order) as u(qid)
                   join public.questions qs on qs.id = u.qid
                   left join public.quiz_attempt_answers ans on ans.attempt_id = a.id and ans.question_id = u.qid
                  group by qs.topic) topic_rows)
  )
  from public.quiz_attempts a join public.quizzes q on q.id = a.quiz_id
  where a.id = p_attempt_id;
$$;

create or replace function public.submit_quiz_attempt(p_attempt_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := public._require_user();
  att record;
  qz record;
  total integer;
  earned integer;
  pct numeric;
  xp integer := 0;
  badges jsonb := '[]'::jsonb;
  lesson_result jsonb;
begin
  select * into att from public.quiz_attempts where id = p_attempt_id and user_id = uid for update;
  if att.id is null then
    raise exception 'Attempt not found' using errcode = 'P0002';
  end if;
  if att.submitted_at is not null then
    return public._attempt_result(p_attempt_id) || jsonb_build_object('xp_awarded', 0, 'achievements', '[]'::jsonb);
  end if;
  select * into qz from public.quizzes where id = att.quiz_id;

  -- Grade every saved answer server-side.
  update public.quiz_attempt_answers ans
     set is_correct = public._grade(ans.question_id, ans.selected_option_ids),
         points_awarded = case when public._grade(ans.question_id, ans.selected_option_ids)
                               then (select points from public.quiz_questions where quiz_id = att.quiz_id and question_id = ans.question_id) else 0 end,
         locked = true
   where ans.attempt_id = p_attempt_id;
  -- Unanswered questions are recorded as incorrect so topic breakdowns include them.
  insert into public.quiz_attempt_answers (attempt_id, question_id, selected_option_ids, is_correct, points_awarded, locked)
  select p_attempt_id, qid, '{}', false, 0, true from unnest(att.question_order) as u(qid)
  on conflict do nothing;

  select coalesce(sum(qq.points), 0) into total from public.quiz_questions qq where qq.quiz_id = att.quiz_id and qq.question_id = any (att.question_order);
  select coalesce(sum(points_awarded), 0) into earned from public.quiz_attempt_answers where attempt_id = p_attempt_id;
  pct := case when total = 0 then 0 else round(100.0 * earned / total, 2) end;

  update public.quiz_attempts
     set submitted_at = now(), score = earned, max_score = total, accuracy = pct, passed = pct >= qz.pass_percent
   where id = p_attempt_id;

  if pct >= qz.pass_percent then
    xp := public._award_xp(uid, 'quiz', qz.id::text, qz.xp_reward, qz.subject_id);
    if qz.kind = 'topic' and qz.lesson_id is not null then
      lesson_result := public._complete_lesson(uid, qz.lesson_id);
      xp := xp + coalesce((lesson_result ->> 'xp_awarded')::integer, 0);
    end if;
  end if;
  perform public._log_activity(uid, 'quiz_submitted', 'Scored ' || round(pct)::text || '% on ' || qz.title, '/quizzes/' || qz.slug,
                               jsonb_build_object('attempt_id', p_attempt_id, 'accuracy', pct, 'passed', pct >= qz.pass_percent));
  perform public._touch_streak(uid);
  badges := public._evaluate_achievements(uid);

  return public._attempt_result(p_attempt_id) || jsonb_build_object('xp_awarded', xp, 'achievements', badges || coalesce(lesson_result -> 'achievements', '[]'::jsonb),
                                                                   'lesson_completed', lesson_result is not null and not coalesce((lesson_result ->> 'already_completed')::boolean, true),
                                                                   'course_completed', coalesce((lesson_result ->> 'course_completed')::boolean, false));
end $$;

create or replace function public.get_attempt_result(p_attempt_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := public._require_user();
begin
  if not exists (select 1 from public.quiz_attempts where id = p_attempt_id and (user_id = uid or public.is_staff()) and submitted_at is not null) then
    raise exception 'Attempt not found' using errcode = 'P0002';
  end if;
  return public._attempt_result(p_attempt_id);
end $$;

-- Topic accuracy across all submitted attempts; topics under 70% with 2+ answers are "weak".
create or replace function public.get_topic_performance() returns table (subject_id uuid, subject_slug text, subject_name text, topic text, correct integer, total integer, accuracy numeric, lesson_id uuid)
language sql stable security definer set search_path = public as $$
  select s.id, s.slug, s.name, q.topic,
         (count(*) filter (where ans.is_correct))::integer,
         count(*)::integer,
         round(100.0 * count(*) filter (where ans.is_correct) / count(*), 0),
         (array_agg(q.lesson_id) filter (where q.lesson_id is not null))[1]
    from public.quiz_attempt_answers ans
    join public.quiz_attempts a on a.id = ans.attempt_id
    join public.questions q on q.id = ans.question_id
    join public.subjects s on s.id = q.subject_id
   where a.user_id = auth.uid() and a.submitted_at is not null
   group by s.id, s.slug, s.name, q.topic;
$$;

-- ---------------------------------------------------------------------------------------------
-- Practice challenges
-- ---------------------------------------------------------------------------------------------
-- Records a solve verified by the practice engine. XP is granted once per challenge.
create or replace function public.record_challenge_solve(p_challenge_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := public._require_user();
  ch record;
  n integer;
  xp integer := 0;
  recent integer;
begin
  select * into ch from public.challenges where id = p_challenge_id and is_published;
  if ch.id is null then
    raise exception 'Challenge not found' using errcode = 'P0002';
  end if;
  -- Rate limit: a real learner does not solve 30 challenges in 10 minutes.
  select count(*) into recent from public.challenge_solves where user_id = uid and solved_at > now() - interval '10 minutes';
  if recent >= 30 then
    raise exception 'Too many submissions, take a short break' using errcode = '54000';
  end if;
  insert into public.challenge_solves (user_id, challenge_id) values (uid, p_challenge_id) on conflict do nothing;
  get diagnostics n = row_count;
  if n > 0 then
    xp := public._award_xp(uid, 'challenge', p_challenge_id::text, ch.xp_reward, ch.subject_id);
    perform public._log_activity(uid, 'challenge_solved', 'Solved ' || ch.title, '/practice/' || ch.engine || '/' || ch.slug);
  end if;
  perform public._touch_streak(uid);
  return jsonb_build_object('xp_awarded', xp, 'already_solved', n = 0, 'achievements', public._evaluate_achievements(uid));
end $$;

-- ---------------------------------------------------------------------------------------------
-- Leaderboard and AI quota
-- ---------------------------------------------------------------------------------------------
create or replace function public.get_leaderboard(p_period text default 'week', p_limit integer default 50)
returns table (rank bigint, user_id uuid, display_name text, avatar_url text, xp bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  with totals as (
    select p.id, p.display_name, p.avatar_url,
           case when p_period = 'all' then p.xp::bigint
                else coalesce((select sum(e.amount) from public.xp_events e where e.user_id = p.id and e.created_at >= date_trunc('week', now())), 0) end as xp
      from public.profiles p
     where p.leaderboard_opt_in and not p.is_suspended
  )
  select rank() over (order by t.xp desc), t.id, t.display_name, t.avatar_url, t.xp, t.id = auth.uid()
    from totals t where t.xp > 0
   order by t.xp desc, t.display_name
   limit least(greatest(p_limit, 1), 100);
$$;

-- Atomically consumes one AI mentor request from today's quota. The limit is decided here from the
-- learner's plan, never by the caller.
create or replace function public.consume_ai_quota() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := public._require_user();
  lim integer;
  used integer;
  today date := (now() at time zone 'UTC')::date;
begin
  select case when plan = 'pro' then 200 when role in ('admin', 'editor') then 200 else 25 end into lim from public.profiles where id = uid;
  insert into public.ai_usage (user_id, day, requests) values (uid, today, 1)
  on conflict (user_id, day) do update set requests = public.ai_usage.requests + 1
  where public.ai_usage.requests < lim
  returning requests into used;
  if used is null then
    select requests into used from public.ai_usage where user_id = uid and day = today;
    return jsonb_build_object('allowed', false, 'used', used, 'limit', lim);
  end if;
  return jsonb_build_object('allowed', true, 'used', used, 'limit', lim);
end $$;

create or replace function public.get_ai_quota() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'used', coalesce((select requests from public.ai_usage where user_id = auth.uid() and day = (now() at time zone 'UTC')::date), 0),
    'limit', (select case when plan = 'pro' or role in ('admin', 'editor') then 200 else 25 end from public.profiles where id = auth.uid())
  );
$$;

-- ---------------------------------------------------------------------------------------------
-- Admin actions (audited)
-- ---------------------------------------------------------------------------------------------
create or replace function public.admin_update_user(p_user_id uuid, p_role public.app_role default null, p_suspended boolean default null)
returns void language plpgsql security definer set search_path = public as $$
declare actor uuid := auth.uid();
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if p_user_id = actor and (p_role is distinct from 'admin' and p_role is not null or p_suspended) then
    raise exception 'You cannot remove your own admin access' using errcode = '22023';
  end if;
  update public.profiles
     set role = coalesce(p_role, role), is_suspended = coalesce(p_suspended, is_suspended)
   where id = p_user_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (actor, 'user.update', 'profile', p_user_id::text, jsonb_strip_nulls(jsonb_build_object('role', p_role, 'suspended', p_suspended)));
end $$;

create or replace function public.write_audit_log(p_action text, p_entity_type text, p_entity_id text, p_details jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then
    raise exception 'Staff only' using errcode = '42501';
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (auth.uid(), left(p_action, 80), left(p_entity_type, 40), left(p_entity_id, 80), coalesce(p_details, '{}'::jsonb));
end $$;

-- ---------------------------------------------------------------------------------------------
-- Execute permissions: internal helpers are private; public RPCs need a signed-in user.
-- ---------------------------------------------------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_staff(), public.is_admin(), public.current_role_is(public.app_role[]) to anon, authenticated;
grant execute on function
  public.track_lesson_visit(uuid),
  public.complete_lesson(uuid),
  public.start_quiz_attempt(uuid, boolean),
  public.answer_question(uuid, uuid, uuid[]),
  public.submit_quiz_attempt(uuid),
  public.get_attempt_result(uuid),
  public.get_topic_performance(),
  public.record_challenge_solve(uuid),
  public.get_leaderboard(text, integer),
  public.consume_ai_quota(),
  public.get_ai_quota(),
  public.admin_update_user(uuid, public.app_role, boolean),
  public.write_audit_log(text, text, text, jsonb)
to authenticated;
-- Trigger functions still run (triggers do not need EXECUTE for the caller).
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
