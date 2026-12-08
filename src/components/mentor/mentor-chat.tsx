"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, Loader2, Sparkles, Trash2, User } from "lucide-react";
import { FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { deleteConversation } from "@/lib/ai/actions";
import { cn } from "@/lib/utils";

type Msg = { id: string; role: "user" | "assistant"; content: string };
type Props = { conversationId: string | null; initialMessages: Msg[]; lesson: { id: string; title: string } | null; quota: { used: number; limit: number } };

const STARTERS = [
  "Explain the difference between WHERE and HAVING with an example.",
  "When should I use XLOOKUP instead of VLOOKUP?",
  "What does CALCULATE do in DAX, in simple terms?",
  "Give me a hint for finding the top customer in each region with SQL.",
];

/** Renders text with fenced code blocks. Everything is rendered as text, never as HTML. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/```(\w*)\n?([\s\S]*?)(?:```|$)/g);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(<p key={`t${i}`} className="whitespace-pre-wrap">{parts[i].replace(/^\n+|\n+$/g, "")}</p>);
    if (parts[i + 2] !== undefined)
      out.push(
        <pre key={`c${i}`} className="overflow-x-auto rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-relaxed" aria-label={parts[i + 1] ? `${parts[i + 1]} code` : "code"}>
          <code>{parts[i + 2].replace(/\n$/, "")}</code>
        </pre>,
      );
  }
  return <div className="space-y-3">{out}</div>;
}

export function MentorChat({ conversationId, initialMessages, lesson, quota: initialQuota }: Props) {
  const router = useRouter();
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState(initialQuota);
  const [convo, setConvo] = useState(conversationId);
  const [confirming, setConfirming] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const remaining = Math.max(quota.limit - quota.used, 0);

  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setError(null);
    setBusy(true);
    setInput("");
    const userMsg: Msg = { id: `u${Date.now()}`, role: "user", content: message };
    const replyId = `a${Date.now()}`;
    setMessages((m) => [...m, userMsg]);
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId: convo, lessonId: convo ? null : lesson?.id ?? null }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        setMessages((m) => m.filter((x) => x.id !== userMsg.id));
        setInput(message);
        setError(data.error ?? "The mentor couldn't answer just now. Try again.");
        return;
      }
      const id = res.headers.get("X-Conversation-Id");
      const used = Number(res.headers.get("X-Quota-Used"));
      if (Number.isFinite(used)) setQuota((q) => ({ ...q, used }));
      if (id && id !== convo) {
        setConvo(id);
        window.history.replaceState(null, "", `/mentor?c=${id}`);
      }
      setMessages((m) => [...m, { id: replyId, role: "assistant", content: "" }]);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, content: x.content + chunk } : x)));
      }
      router.refresh();
    } catch {
      setError("Connection lost. Check your network and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!convo) return;
    if (!confirming) return setConfirming(true);
    const { ok } = await deleteConversation(convo);
    if (ok) router.push("/mentor");
    else setError("Could not delete this conversation.");
  }

  return (
    <section aria-label="Mentor conversation" className="flex min-h-[60vh] flex-col rounded-2xl border border-border bg-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3 text-sm">
        <span className="inline-flex items-center gap-2 text-muted">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          {lesson && !convo ? <>Asking about <span className="font-medium text-foreground">{lesson.title}</span></> : "AI-generated answers. Verify anything important."}
        </span>
        <span className="flex items-center gap-3">
          <span className="text-muted" aria-live="polite">
            {remaining} of {quota.limit} messages left today
          </span>
          {convo && (
            <Button variant={confirming ? "danger" : "ghost"} size="xs" onClick={remove} onBlur={() => setConfirming(false)}>
              <Trash2 className="size-3.5" aria-hidden="true" /> {confirming ? "Confirm delete" : "Delete conversation"}
            </Button>
          )}
        </span>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6" aria-live="polite" aria-busy={busy}>
        {messages.length === 0 && (
          <div className="mx-auto max-w-lg text-center">
            <Bot className="mx-auto size-8 text-primary" aria-hidden="true" />
            <p className="mt-3 font-medium">How can I help you learn today?</p>
            <p className="mt-1 text-sm text-muted">I give hints before full solutions, so you still do the thinking. Try one of these:</p>
            <div className="mt-5 grid gap-2 text-left sm:grid-cols-2">
              {STARTERS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} disabled={busy || remaining === 0} className="rounded-xl border border-border p-3 text-sm hover:border-primary disabled:opacity-50">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <article key={m.id} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
            <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full", m.role === "user" ? "bg-secondary/20 text-secondary" : "bg-primary/15 text-primary")} aria-hidden="true">
              {m.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
            </span>
            <div className={cn("max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed", m.role === "user" ? "bg-elevated" : "border border-border bg-surface")}>
              <span className="sr-only">{m.role === "user" ? "You said:" : "Mentor (AI-generated) said:"}</span>
              {m.content ? <Rich text={m.content} /> : <Loader2 className="size-4 animate-spin text-muted" aria-label="Mentor is writing" />}
            </div>
          </article>
        ))}
        <div ref={endRef} />
      </div>

      <form
        className="border-t border-border p-4"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        {error && (
          <div className="mb-3">
            <FormAlert tone="error">{error}</FormAlert>
          </div>
        )}
        <label htmlFor="mentor-input" className="sr-only">
          Your question
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id="mentor-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={2}
            maxLength={4000}
            disabled={remaining === 0}
            placeholder={remaining === 0 ? "You've used today's messages. Come back tomorrow." : "Ask a question, paste a query or formula... (Enter to send, Shift+Enter for a new line)"}
            className="min-h-[44px] flex-1 resize-y rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60"
          />
          <Button type="submit" disabled={busy || !input.trim() || remaining === 0} aria-label="Send question">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ArrowUp className="size-4" aria-hidden="true" />}
          </Button>
        </div>
      </form>
    </section>
  );
}
