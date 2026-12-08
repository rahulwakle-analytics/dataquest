import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/auth-forms";
import { safeNext } from "@/lib/auth/validation";

export const metadata: Metadata = { title: "Create your free account", robots: { index: false } };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const dest = safeNext(next);
  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">Create your free account</h1>
      <p className="mb-6 mt-1 text-sm text-muted">Track progress, earn XP and keep your streak. Every course is free.</p>
      <SignUpForm next={dest} />
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(dest)}`} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
