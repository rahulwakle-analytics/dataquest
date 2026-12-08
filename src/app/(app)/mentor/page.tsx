import type { Metadata } from "next";
import Link from "next/link";
import { Bot, KeyRound } from "lucide-react";
import { MentorChat } from "@/components/mentor/mentor-chat";
import { EmptyState, PageShell, PageTitle } from "@/components/page-shell";
import { isMentorConfigured } from "@/lib/ai/mentor";
import { requireViewer } from "@/lib/auth/session";
import { timeAgo } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "AI Mentor", robots: { index: false } };

type Props = { searchParams: Promise<{ c?: string; lesson?: string }> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function MentorPage({ searchParams }: Props) {
  const viewer = await requireViewer("/mentor");
  const { c, lesson } = await searchParams;
  const configured = isMentorConfigured();
  const supabase = await createClient();

  const [{ data: conversations }, { data: quota }] = await Promise.all([
    supabase.from("ai_conversations").select("id, title, updated_at").eq("user_id", viewer.id).order("updated_at", { ascending: false }).limit(30),
    supabase.rpc("get_ai_quota"),
  ]);
  const requested = c && UUID.test(c) ? c : null;
  const { data: owned } = requested ? await supabase.from("ai_conversations").select("id").eq("id", requested).maybeSingle() : { data: null };
  const activeId = owned?.id ?? null;
  const { data: messages } = activeId
    ? await supabase.from("ai_messages").select("id, role, content").eq("conversation_id", activeId).order("id")
    : { data: [] as { id: number; role: string; content: string }[] };

  let lessonInfo: { id: string; title: string } | null = null;
  if (!activeId && lesson && UUID.test(lesson)) {
    const { data } = await supabase.from("lessons").select("id, title").eq("id", lesson).maybeSingle();
    lessonInfo = data;
  }
  const q = (quota as { used: number; limit: number } | null) ?? { used: 0, limit: 25 };

  return (
    <PageShell width="wide">
      <PageTitle
        eyebrow="AI Mentor"
        title="Ask anything about data analytics"
        description="Explanations, hints and help with SQL, Excel formulas, DAX, Python and statistics. Answers are AI-generated and can be wrong, so check anything important."
      />
      {!configured ? (
        <EmptyState
          icon={<KeyRound className="size-6" />}
          title="The AI mentor isn't switched on yet"
          description="This server doesn't have an Anthropic API key configured, so the mentor can't answer questions. Everything else in Analyst Forge works as normal."
          action={
            <Link href="/courses" className="text-sm font-medium text-primary hover:underline">
              Keep learning
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside aria-label="Conversations" className="order-2 lg:order-1">
            <Link href="/mentor" className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary">
              <Bot className="size-4" aria-hidden="true" /> New conversation
            </Link>
            {conversations?.length ? (
              <ul className="space-y-1">
                {conversations.map((cv) => (
                  <li key={cv.id}>
                    <Link
                      href={`/mentor?c=${cv.id}`}
                      aria-current={cv.id === activeId ? "page" : undefined}
                      className={cn("block rounded-lg px-3 py-2 text-sm hover:bg-elevated", cv.id === activeId && "bg-elevated text-foreground")}
                    >
                      <span className="line-clamp-1">{cv.title}</span>
                      <span className="text-xs text-muted">{timeAgo(cv.updated_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-1 text-sm text-muted">Your conversations will appear here.</p>
            )}
          </aside>
          <div className="order-1 lg:order-2">
            <MentorChat
              key={activeId ?? `new-${lessonInfo?.id ?? ""}`}
              conversationId={activeId}
              initialMessages={(messages ?? []).map((m) => ({ id: String(m.id), role: m.role as "user" | "assistant", content: m.content }))}
              lesson={lessonInfo}
              quota={q}
            />
          </div>
        </div>
      )}
    </PageShell>
  );
}
