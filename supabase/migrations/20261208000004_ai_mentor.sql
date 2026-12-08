-- AI mentor conversations. Learners read their own history; every write goes through the server
-- route, which checks the session, the daily quota and a short burst limit before calling the model.

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  lesson_id uuid references public.lessons (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ai_conversations_user_idx on public.ai_conversations (user_id, updated_at desc);

create table public.ai_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 20000),
  created_at timestamptz not null default now()
);
create index ai_messages_conversation_idx on public.ai_messages (conversation_id, id);
create index ai_messages_user_recent_idx on public.ai_messages (user_id, created_at desc);

alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

create policy ai_conversations_own_select on public.ai_conversations for select using (user_id = auth.uid());
create policy ai_conversations_own_delete on public.ai_conversations for delete using (user_id = auth.uid());
create policy ai_messages_own_select on public.ai_messages for select using (user_id = auth.uid());

-- Inserts and updates happen only on the server (service role) after the route has authorised the
-- request, so a learner cannot plant assistant messages that would be replayed to the model.
revoke insert, update on public.ai_conversations from anon, authenticated;
revoke insert, update, delete on public.ai_messages from anon, authenticated;
grant select, delete on public.ai_conversations to authenticated;
grant select on public.ai_messages to authenticated;
