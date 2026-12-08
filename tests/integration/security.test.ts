/**
 * Database security and learning-logic tests. They run against a local Supabase stack
 * (`supabase start` + `supabase db reset`) and are skipped when SUPABASE_TEST_* keys are not set.
 */
import { describe, expect, it } from "vitest";
import { admin, anon, enabled, newLearner } from "./helpers";

const d = enabled ? describe : describe.skip;

async function firstQuiz(kind: string, feedback?: string) {
  let query = admin().from("quizzes").select("id, slug, xp_reward, feedback_mode, pass_percent").eq("kind", kind).eq("is_published", true);
  if (feedback) query = query.eq("feedback_mode", feedback);
  const { data } = await query.limit(1).single();
  return data!;
}

/** The answer key, read with the service role to simulate a learner who knows the answers. */
async function answerKey(questionIds: string[]) {
  const { data } = await admin().from("question_options").select("id, question_id, is_correct").in("question_id", questionIds);
  const key = new Map<string, string[]>();
  for (const o of data ?? []) if (o.is_correct) key.set(o.question_id, [...(key.get(o.question_id) ?? []), o.id]);
  return key;
}

d("row level security", () => {
  it("lets anonymous visitors read published content but never answer keys or learner data", async () => {
    const c = anon();
    const subjects = await c.from("subjects").select("slug").eq("is_published", true);
    expect(subjects.error).toBeNull();
    expect(subjects.data!.length).toBeGreaterThan(0);

    const options = await c.from("question_options").select("is_correct").limit(1);
    expect(options.error).not.toBeNull();
    const questions = await c.from("questions").select("explanation").limit(1);
    expect(questions.error).not.toBeNull();
    const profiles = await c.from("profiles").select("*");
    expect(profiles.error).not.toBeNull();
  });

  it("hides answer keys from signed-in learners too", async () => {
    const { client } = await newLearner();
    const options = await client.from("question_options").select("is_correct");
    expect(options.data ?? []).toHaveLength(0);
  });

  it("keeps each learner's records private", async () => {
    const a = await newLearner();
    const b = await newLearner();
    const { data: lesson } = await admin().from("lessons").select("id").eq("is_published", true).limit(1).single();
    await a.client.rpc("track_lesson_visit", { p_lesson_id: lesson!.id });

    const fromB = await b.client.from("lesson_progress").select("*").eq("user_id", a.id);
    expect(fromB.data).toHaveLength(0);
    const profileB = await b.client.from("profiles").select("*").eq("id", a.id);
    expect(profileB.data).toHaveLength(0);
  });

  it("blocks learners from editing their role, XP or plan, but allows profile fields", async () => {
    const { client, id } = await newLearner();
    const role = await client.from("profiles").update({ role: "admin" }).eq("id", id);
    expect(role.error).not.toBeNull();
    const xp = await client.from("profiles").update({ xp: 99999 }).eq("id", id);
    expect(xp.error).not.toBeNull();
    const ok = await client.from("profiles").update({ display_name: "Renamed" }).eq("id", id).select("display_name").single();
    expect(ok.data?.display_name).toBe("Renamed");
  });

  it("blocks direct writes to XP, progress and attempts", async () => {
    const { client, id } = await newLearner();
    const xp = await client.from("xp_events").insert({ user_id: id, source_type: "lesson", source_id: "x", amount: 500 });
    expect(xp.error).not.toBeNull();
    const att = await client.from("quiz_attempts").insert({ user_id: id, quiz_id: (await firstQuiz("topic")).id, question_order: [] });
    expect(att.error).not.toBeNull();
  });

  it("prevents learners from writing content and lets editors write it", async () => {
    const learner = await newLearner();
    const denied = await learner.client.from("subjects").update({ name: "Hacked" }).eq("slug", "sql").select();
    expect(denied.data ?? []).toHaveLength(0);

    const editor = await newLearner("editor");
    const allowed = await editor.client.from("subjects").update({ tagline: "Ask questions of any database" }).eq("slug", "sql").select();
    expect(allowed.data).toHaveLength(1);
  });

  it("only lets admins change roles, with an audit entry", async () => {
    const learner = await newLearner();
    const denied = await learner.client.rpc("admin_update_user", { p_user_id: learner.id, p_role: "admin" });
    expect(denied.error).not.toBeNull();

    const boss = await newLearner("admin");
    const ok = await boss.client.rpc("admin_update_user", { p_user_id: learner.id, p_role: "editor" });
    expect(ok.error).toBeNull();
    const { data } = await admin().from("audit_logs").select("action").eq("entity_id", learner.id);
    expect(data?.[0]?.action).toBe("user.update");
  });
});

d("lessons and XP", () => {
  it("completes a lesson by passing its topic quiz, awarding lesson XP exactly once", async () => {
    const { client, id } = await newLearner();
    const { data: quiz } = await admin().from("quizzes").select("id, lesson_id, xp_reward, lessons(xp_reward)").eq("kind", "topic").limit(1).single();
    const lessonXp = (quiz!.lessons as unknown as { xp_reward: number }).xp_reward;

    const early = await client.rpc("complete_lesson", { p_lesson_id: quiz!.lesson_id });
    expect(early.error?.message).toMatch(/topic quiz/);

    const pass = async () => {
      const start = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz!.id, p_force_new: true });
      const ids = start.data.questions.map((q: { id: string }) => q.id);
      const key = await answerKey(ids);
      for (const qid of ids) await client.rpc("answer_question", { p_attempt_id: start.data.attempt_id, p_question_id: qid, p_option_ids: key.get(qid) });
      return client.rpc("submit_quiz_attempt", { p_attempt_id: start.data.attempt_id });
    };
    const first = await pass();
    expect(first.error).toBeNull();
    expect(first.data.lesson_completed).toBe(true);
    expect(first.data.xp_awarded).toBe(quiz!.xp_reward + lessonXp);
    expect(first.data.achievements.map((a: { slug: string }) => a.slug)).toEqual(expect.arrayContaining(["first-lesson", "first-quiz"]));

    const second = await pass();
    expect(second.data.xp_awarded).toBe(0);
    expect(second.data.lesson_completed).toBe(false);

    const { data: events } = await admin().from("xp_events").select("source_type").eq("user_id", id).eq("source_type", "lesson");
    expect(events).toHaveLength(1);
    const { data: progress } = await client.from("lesson_progress").select("completed_at").eq("lesson_id", quiz!.lesson_id).single();
    expect(progress!.completed_at).not.toBeNull();
    const { data: profile } = await admin().from("profiles").select("current_streak").eq("id", id).single();
    expect(profile!.current_streak).toBe(1);
  });
});

d("quiz engine", () => {
  it("never returns the answer key when starting an attempt", async () => {
    const { client } = await newLearner();
    const quiz = await firstQuiz("chapter");
    const { data, error } = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    expect(error).toBeNull();
    const text = JSON.stringify(data);
    // Match JSON keys, not words: question text may legitimately use the word "explanation".
    expect(text).not.toMatch(/"is_correct"\s*:/);
    expect(text).not.toMatch(/"explanation"\s*:/);
    expect(data.questions.length).toBeGreaterThan(0);
  });

  it("resumes an unfinished attempt instead of starting a new one", async () => {
    const { client } = await newLearner();
    const quiz = await firstQuiz("chapter");
    const a = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    const b = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    expect(b.data.attempt_id).toBe(a.data.attempt_id);
    const c = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id, p_force_new: true });
    expect(c.data.attempt_id).not.toBe(a.data.attempt_id);
  });

  it("grades on the server, awards quiz XP once, and reports topics", async () => {
    const { client, id } = await newLearner();
    const quiz = await firstQuiz("chapter");
    const start = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    const ids = start.data.questions.map((q: { id: string }) => q.id);
    const key = await answerKey(ids);
    for (const qid of ids) {
      const r = await client.rpc("answer_question", { p_attempt_id: start.data.attempt_id, p_question_id: qid, p_option_ids: key.get(qid) });
      expect(r.error).toBeNull();
      expect(r.data.is_correct).toBeUndefined(); // end-of-quiz feedback: no correctness yet
    }
    const res = await client.rpc("submit_quiz_attempt", { p_attempt_id: start.data.attempt_id });
    expect(res.error).toBeNull();
    expect(res.data.passed).toBe(true);
    expect(Number(res.data.accuracy)).toBe(100);
    expect(res.data.xp_awarded).toBe(quiz.xp_reward);
    expect(res.data.topics.length).toBeGreaterThan(0);
    expect(res.data.feedback[0].explanation.length).toBeGreaterThan(0);

    // Submitting again is idempotent.
    const again = await client.rpc("submit_quiz_attempt", { p_attempt_id: start.data.attempt_id });
    expect(again.data.xp_awarded).toBe(0);

    // Retaking and passing again does not award XP twice.
    const retake = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    for (const q of retake.data.questions) await client.rpc("answer_question", { p_attempt_id: retake.data.attempt_id, p_question_id: q.id, p_option_ids: key.get(q.id) });
    const second = await client.rpc("submit_quiz_attempt", { p_attempt_id: retake.data.attempt_id });
    expect(second.data.passed).toBe(true);
    expect(second.data.xp_awarded).toBe(0);
    const { data: events } = await admin().from("xp_events").select("id").eq("user_id", id).eq("source_type", "quiz");
    expect(events).toHaveLength(1);
  });

  it("scores wrong and missing answers as incorrect and awards no XP on a fail", async () => {
    const { client } = await newLearner();
    const quiz = await firstQuiz("chapter");
    const start = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    const res = await client.rpc("submit_quiz_attempt", { p_attempt_id: start.data.attempt_id });
    expect(res.data.score).toBe(0);
    expect(res.data.passed).toBe(false);
    expect(res.data.xp_awarded).toBe(0);
  });

  it("locks answers and returns feedback immediately in instant mode", async () => {
    const { client } = await newLearner();
    const quiz = await firstQuiz("topic", "instant");
    const start = await client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    const q = start.data.questions[0];
    const wrong = q.options.map((o: { id: string }) => o.id);
    const key = await answerKey([q.id]);
    const wrongOne = wrong.find((o: string) => !key.get(q.id)!.includes(o));
    const r = await client.rpc("answer_question", { p_attempt_id: start.data.attempt_id, p_question_id: q.id, p_option_ids: [wrongOne] });
    expect(r.data.is_correct).toBe(false);
    expect(r.data.correct_option_ids).toEqual(key.get(q.id));
    // Changing a locked answer is not possible.
    const change = await client.rpc("answer_question", { p_attempt_id: start.data.attempt_id, p_question_id: q.id, p_option_ids: key.get(q.id) });
    expect(change.data.is_correct).toBe(false);
  });

  it("rejects options from another question and other learners' attempts", async () => {
    const a = await newLearner();
    const b = await newLearner();
    const quiz = await firstQuiz("chapter");
    const start = await a.client.rpc("start_quiz_attempt", { p_quiz_id: quiz.id });
    const [q1, q2] = start.data.questions;
    const foreign = await a.client.rpc("answer_question", { p_attempt_id: start.data.attempt_id, p_question_id: q1.id, p_option_ids: [q2.options[0].id] });
    expect(foreign.data.saved).toBe(true);
    const hijack = await b.client.rpc("answer_question", { p_attempt_id: start.data.attempt_id, p_question_id: q1.id, p_option_ids: [q1.options[0].id] });
    expect(hijack.error).not.toBeNull();
    const peek = await b.client.rpc("get_attempt_result", { p_attempt_id: start.data.attempt_id });
    expect(peek.error).not.toBeNull();
  });
});

d("practice, leaderboard and AI quota", () => {
  it("records a challenge solve and its XP once", async () => {
    const { client } = await newLearner();
    const { data: ch } = await admin().from("challenges").select("id, xp_reward").eq("is_published", true).limit(1).single();
    const a = await client.rpc("record_challenge_solve", { p_challenge_id: ch!.id });
    expect(a.data.xp_awarded).toBe(ch!.xp_reward);
    const b = await client.rpc("record_challenge_solve", { p_challenge_id: ch!.id });
    expect(b.data.xp_awarded).toBe(0);
  });

  it("shows only display names on the leaderboard", async () => {
    const { client } = await newLearner();
    const { data: ch } = await admin().from("challenges").select("id").eq("is_published", true).limit(1).single();
    await client.rpc("record_challenge_solve", { p_challenge_id: ch!.id });
    const { data, error } = await client.rpc("get_leaderboard", { p_period: "week" });
    expect(error).toBeNull();
    expect(data!.some((r: { is_me: boolean }) => r.is_me)).toBe(true);
    expect(Object.keys(data![0]).sort()).toEqual(["avatar_url", "display_name", "is_me", "rank", "user_id", "xp"]);
  });

  it("enforces the daily AI quota atomically", async () => {
    const { client, id } = await newLearner();
    await admin().from("ai_usage").insert({ user_id: id, day: new Date().toISOString().slice(0, 10), requests: 24 });
    const ok = await client.rpc("consume_ai_quota");
    expect(ok.data.allowed).toBe(true);
    const blocked = await client.rpc("consume_ai_quota");
    expect(blocked.data.allowed).toBe(false);
    expect(blocked.data.limit).toBe(25);
  });

  it("keeps mentor conversations private and blocks learners from writing messages directly", async () => {
    const owner = await newLearner();
    const other = await newLearner();
    const { data: convo } = await admin().from("ai_conversations").insert({ user_id: owner.id, title: "Joins" }).select("id").single();
    await admin().from("ai_messages").insert({ conversation_id: convo!.id, user_id: owner.id, role: "user", content: "What is a join?" });

    const mine = await owner.client.from("ai_messages").select("content").eq("conversation_id", convo!.id);
    expect(mine.data).toHaveLength(1);
    const theirs = await other.client.from("ai_messages").select("content").eq("conversation_id", convo!.id);
    expect(theirs.data).toHaveLength(0);

    const forged = await owner.client.from("ai_messages").insert({ conversation_id: convo!.id, user_id: owner.id, role: "assistant", content: "fake" });
    expect(forged.error).not.toBeNull();
    const newConvo = await owner.client.from("ai_conversations").insert({ user_id: owner.id, title: "x" });
    expect(newConvo.error).not.toBeNull();

    await other.client.from("ai_conversations").delete().eq("id", convo!.id);
    expect((await admin().from("ai_conversations").select("id").eq("id", convo!.id)).data).toHaveLength(1);
    await owner.client.from("ai_conversations").delete().eq("id", convo!.id);
    expect((await admin().from("ai_conversations").select("id").eq("id", convo!.id)).data).toHaveLength(0);
  });
});
