"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const notConfigured = error.message.includes("Supabase is not configured");
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-warning/10 text-warning">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-xl font-semibold">{notConfigured ? "Learning content is not connected yet" : "Something went wrong"}</h1>
      <p className="mt-2 text-sm text-muted">
        {notConfigured
          ? "This deployment has no database configured, so courses and progress cannot load. The practice playgrounds still work."
          : "We could not load this page. Your progress is safe. Try again, or go back to the course catalogue."}
      </p>
      <div className="mt-6 flex gap-2">
        {!notConfigured && (
          <Button onClick={reset}>
            <RotateCcw aria-hidden /> Try again
          </Button>
        )}
        <Button asChild variant="secondary">
          <Link href={notConfigured ? "/practice" : "/courses"}>{notConfigured ? "Open the practice lab" : "Back to courses"}</Link>
        </Button>
      </div>
      {error.digest && <p className="mt-6 font-mono text-xs text-muted">Reference: {error.digest}</p>}
    </div>
  );
}
