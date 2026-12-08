"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { Field, FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { requestPasswordReset, signIn, signUp, updatePassword } from "@/lib/auth/actions";
import type { FormState } from "@/lib/auth/validation";

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}

function Status({ state }: { state: FormState }) {
  if (state?.error) return <FormAlert tone="error">{state.error}</FormAlert>;
  if (state?.message) return <FormAlert tone="success">{state.message}</FormAlert>;
  return null;
}

export function SignInForm({ next, linkError }: { next: string; linkError?: boolean }) {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {linkError && !state && <FormAlert tone="error">That link is invalid or has expired. Sign in, or request a new link.</FormAlert>}
      <Status state={state} />
      <input type="hidden" name="next" value={next} />
      <Field label="Email" name="email" type="email" autoComplete="email" required error={state?.fieldErrors?.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required error={state?.fieldErrors?.password} />
      <div className="-mt-1 text-right text-sm">
        <Link href="/forgot-password" className="text-primary hover:underline">
          Forgot password?
        </Link>
      </div>
      <Submit pending={pending}>Sign in</Submit>
    </form>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signUp, undefined);
  if (state?.message) return <FormAlert tone="success">{state.message}</FormAlert>;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <Status state={state} />
      <input type="hidden" name="next" value={next} />
      <Field label="Name" name="displayName" autoComplete="name" required error={state?.fieldErrors?.displayName} />
      <Field label="Email" name="email" type="email" autoComplete="email" required error={state?.fieldErrors?.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required hint="At least 8 characters, with a letter and a number." error={state?.fieldErrors?.password} />
      <Submit pending={pending}>Create free account</Submit>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <Status state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" required error={state?.fieldErrors?.email} />
      <Submit pending={pending}>Send reset link</Submit>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <Status state={state} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" required error={state?.fieldErrors?.password} />
      <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required error={state?.fieldErrors?.confirm} />
      <Submit pending={pending}>Update password</Submit>
    </form>
  );
}
