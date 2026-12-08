-- Dashboard aggregates computed in the learner's own timezone.
create or replace function public.get_learning_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  with me as (
    select p.*, coalesce(nullif(p.timezone, ''), 'UTC') as tz from public.profiles p where p.id = auth.uid()
  ), bounds as (
    select me.*,
           (date_trunc('day', now() at time zone me.tz)) at time zone me.tz as day_start,
           (date_trunc('week', now() at time zone me.tz)) at time zone me.tz as week_start,
           (now() at time zone me.tz)::date as today
      from me
  )
  select jsonb_build_object(
    'xp_today', coalesce((select sum(amount) from public.xp_events e where e.user_id = b.id and e.created_at >= b.day_start), 0),
    'xp_week', coalesce((select sum(amount) from public.xp_events e where e.user_id = b.id and e.created_at >= b.week_start), 0),
    'lessons_week', (select count(*) from public.lesson_progress lp where lp.user_id = b.id and lp.completed_at >= b.week_start),
    'lessons_total', (select count(*) from public.lesson_progress lp where lp.user_id = b.id and lp.completed_at is not null),
    'quizzes_passed', (select count(distinct quiz_id) from public.quiz_attempts a where a.user_id = b.id and a.passed),
    'attempts', (select count(*) from public.quiz_attempts a where a.user_id = b.id and a.submitted_at is not null),
    'avg_accuracy', (select round(avg(accuracy), 0) from public.quiz_attempts a where a.user_id = b.id and a.submitted_at is not null),
    'challenges_solved', (select count(*) from public.challenge_solves s where s.user_id = b.id),
    'badges', (select count(*) from public.user_achievements ua where ua.user_id = b.id),
    -- The streak only counts if the learner was active today or yesterday.
    'streak', case when b.last_active_date >= b.today - 1 then b.current_streak else 0 end,
    'active_today', b.last_active_date = b.today,
    'active_days', (select coalesce(jsonb_agg(d order by d), '[]'::jsonb) from (
        select distinct (e.created_at at time zone b.tz)::date as d from public.xp_events e
         where e.user_id = b.id and e.created_at >= b.week_start) days)
  ) from bounds b;
$$;

create or replace function public.get_subject_xp() returns table (subject_id uuid, xp bigint)
language sql stable security definer set search_path = public as $$
  select e.subject_id, sum(e.amount) from public.xp_events e where e.user_id = auth.uid() and e.subject_id is not null group by e.subject_id;
$$;

revoke execute on function public.get_learning_stats(), public.get_subject_xp() from public, anon;
grant execute on function public.get_learning_stats(), public.get_subject_xp() to authenticated;

-- Progress toward every badge, from the same metrics the database uses to award them.
create or replace function public.get_my_metrics() returns jsonb
language sql stable security definer set search_path = public as $$
  select public._user_metrics(auth.uid());
$$;
revoke execute on function public.get_my_metrics() from public, anon;
grant execute on function public.get_my_metrics() to authenticated;
