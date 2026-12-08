"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { type AdminResult, setPublished } from "@/lib/admin/actions";
import { cn } from "@/lib/utils";

/** A switch that publishes or unpublishes one row. State is shown in text, not colour alone. */
export function PublishToggle({ table, id, published, label }: { table: string; id: string; published: boolean; label: string }) {
  const [on, setOn] = useState(published);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={`${on ? "Unpublish" : "Publish"} ${label}`}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const r = await setPublished(table, id, !on);
            if (r.ok) setOn(!on);
            else setError(r.error ?? "Failed");
          })
        }
        className={cn(
          "inline-flex min-w-[96px] items-center justify-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-60",
          on ? "border-success/40 bg-success/10 text-success" : "border-border text-muted hover:border-primary",
        )}
      >
        {pending ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : <span className={cn("size-1.5 rounded-full", on ? "bg-success" : "bg-muted")} aria-hidden="true" />}
        {on ? "Published" : "Draft"}
      </button>
      {error && (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </span>
  );
}

function Submit({ children, pending }: { children: React.ReactNode; pending: boolean }) {
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} {children}
    </Button>
  );
}

/**
 * A server-action form with an accessible result message. It submits through a transition instead
 * of the form's action attribute, so React does not clear what the admin typed when a save fails.
 */
export function AdminForm({
  action,
  submitLabel,
  children,
  className,
  resetOnSuccess,
}: {
  action: (state: AdminResult | null, f: FormData) => Promise<AdminResult>;
  submitLabel: string;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className={cn("space-y-4", className)} key={resetOnSuccess && state?.ok ? state.id ?? state.message : undefined}>
      {children}
      {state && <FormAlert tone={state.ok ? "success" : "error"}>{state.ok ? state.message : state.error}</FormAlert>}
      <Submit pending={pending}>{submitLabel}</Submit>
    </form>
  );
}
