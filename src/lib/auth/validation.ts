import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);
export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use at most 72 characters")
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/[0-9]/, "Include at least one number");

export const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, "Enter your password").max(72) });
export const signUpSchema = z.object({
  displayName: z.string().trim().min(1, "Tell us what to call you").max(60),
  email: emailSchema,
  password: passwordSchema,
});
export const resetRequestSchema = z.object({ email: emailSchema });
export const newPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

/** Only same-site relative paths are allowed as post-login destinations (prevents open redirects). */
/** Where people land after signing in when no destination was requested. */
export const AFTER_SIGN_IN = "/courses";

export function safeNext(value: unknown, fallback = AFTER_SIGN_IN): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}

export type FormState = { error?: string; fieldErrors?: Record<string, string>; message?: string } | undefined;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
