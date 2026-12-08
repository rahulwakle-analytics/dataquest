import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { getViewer } from "@/lib/auth/session";
import { BURST_LIMIT_PER_MINUTE, HISTORY_LIMIT, MENTOR_MODEL, isMentorConfigured, mentorClient, mentorRequestSchema, mentorSystemPrompt, titleFrom } from "@/lib/ai/mentor";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const json = (status: number, error: string, extra: Record<string, unknown> = {}) => Response.json({ error, ...extra }, { status });

/**
 * Streams a mentor reply as plain text. Order of checks: configuration, session, input, burst
 * limit, daily quota. Only then is the model called. The conversation id is returned in a header
 * so the client can continue the thread; history is always read from the database, never from
 * the browser, so a learner cannot inject fake assistant turns.
 */
export async function POST(request: Request) {
  if (!isMentorConfigured()) return json(503, "The AI mentor is not configured on this server yet.");
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return json(403, "Cross-site requests are not allowed.");
  const viewer = await getViewer();
  if (!viewer) return json(401, "Sign in to use the AI mentor.");

  const body = await request.json().catch(() => null);
  const parsed = mentorRequestSchema.safeParse(body);
  if (!parsed.success) return json(400, parsed.error.issues[0]?.message ?? "Invalid request.");
  const { message, lessonId } = parsed.data;
  let conversationId = parsed.data.conversationId ?? null;

  const supabase = await createClient();
  const admin = createAdminClient();

  // Burst limit: recent user messages in the last minute.
  const since = new Date(Date.now() - 60_000).toISOString();
  const { count: recent } = await admin.from("ai_messages").select("id", { count: "exact", head: true }).eq("user_id", viewer.id).eq("role", "user").gte("created_at", since);
  if ((recent ?? 0) >= BURST_LIMIT_PER_MINUTE) return json(429, "You're sending messages quickly. Wait a minute and try again.");

  // Conversation ownership and lesson context.
  let history: { role: "user" | "assistant"; content: string }[] = [];
  let lesson: { title: string; summary: string | null; course: string; subject: string } | null = null;
  let contextLessonId = lessonId ?? null;
  if (conversationId) {
    const { data: convo } = await supabase.from("ai_conversations").select("id, lesson_id").eq("id", conversationId).maybeSingle();
    if (!convo) return json(404, "That conversation was not found.");
    contextLessonId = convo.lesson_id;
    const { data: rows } = await supabase.from("ai_messages").select("role, content").eq("conversation_id", conversationId).order("id", { ascending: false }).limit(HISTORY_LIMIT);
    history = (rows ?? []).reverse() as typeof history;
  }
  if (contextLessonId) {
    const { data: l } = await supabase.from("lessons").select("title, summary, modules!inner(courses!inner(title, subjects!inner(name)))").eq("id", contextLessonId).maybeSingle();
    if (l) {
      const c = (l.modules as unknown as { courses: { title: string; subjects: { name: string } } }).courses;
      lesson = { title: l.title, summary: l.summary, course: c.title, subject: c.subjects.name };
    } else contextLessonId = null;
  }

  // Daily quota (atomic in the database).
  const { data: quota, error: quotaError } = await supabase.rpc("consume_ai_quota");
  if (quotaError) return json(500, "Could not check your AI usage. Try again.");
  const q = quota as { allowed: boolean; used: number; limit: number };
  if (!q.allowed) return json(429, `You've used all ${q.limit} mentor messages for today. Your allowance resets at midnight UTC.`, { quota: q });

  if (!conversationId) {
    const { data: created, error } = await admin.from("ai_conversations").insert({ user_id: viewer.id, title: titleFrom(message), lesson_id: contextLessonId }).select("id").single();
    if (error || !created) return json(500, "Could not start a conversation. Try again.");
    conversationId = created.id;
  }
  await admin.from("ai_messages").insert({ conversation_id: conversationId, user_id: viewer.id, role: "user", content: message });

  const messages: Anthropic.Beta.BetaMessageParam[] = [...history, { role: "user", content: message }];
  const encoder = new TextEncoder();
  const convoId = conversationId;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let reply = "";
      let modelText = "";
      try {
        const s = mentorClient().beta.messages.stream({
          model: MENTOR_MODEL,
          max_tokens: 4000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: "medium" },
          system: [{ type: "text", text: mentorSystemPrompt(lesson), cache_control: { type: "ephemeral" } }],
          messages,
          // An opaque hash lets Anthropic spot abuse per user without receiving our user id.
          metadata: { user_id: createHash("sha256").update(`dataquest:${viewer.id}`).digest("hex").slice(0, 32) },
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            reply += event.delta.text;
            modelText += event.delta.text;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal" && !reply) {
          reply = modelText = "I can't help with that request. Try asking about a data analytics topic instead.";
          controller.enqueue(encoder.encode(reply));
        } else if (final.stop_reason === "max_tokens") {
          const note = "\n\n(Answer cut short. Ask me to continue.)";
          reply += note;
          controller.enqueue(encoder.encode(note));
        }
      } catch (error) {
        const msg =
          error instanceof Anthropic.RateLimitError
            ? "The mentor is busy right now. Try again in a moment."
            : error instanceof Anthropic.AuthenticationError
              ? "The mentor is misconfigured on the server. Please tell the site admin."
              : "The mentor couldn't answer just now. Try again.";
        console.error("mentor request failed", error instanceof Anthropic.APIError ? { status: error.status, type: error.name } : (error as Error).name);
        const prefix = reply ? "\n\n" : "";
        controller.enqueue(encoder.encode(`${prefix}${msg}`));
      } finally {
        // Only the model's own words are stored (and later replayed), never our error notices.
        if (modelText.trim()) {
          await admin.from("ai_messages").insert({ conversation_id: convoId, user_id: viewer.id, role: "assistant", content: reply.slice(0, 20000) });
          await admin.from("ai_conversations").update({ updated_at: new Date().toISOString() }).eq("id", convoId);
        }
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Conversation-Id": convoId,
      "X-Quota-Used": String(q.used),
      "X-Quota-Limit": String(q.limit),
    },
  });
}
