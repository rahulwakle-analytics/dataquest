"use client";

import { X } from "lucide-react";
import { useTransition } from "react";
import { setBookmark } from "@/lib/learning/actions";

export function RemoveBookmark({ lessonId, list, title }: { lessonId: string; list: "bookmark" | "revision"; title: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      className="focus-ring rounded-md p-1.5 text-muted hover:bg-surface hover:text-foreground disabled:opacity-50"
      aria-label={`Remove ${title} from ${list === "bookmark" ? "bookmarks" : "revision list"}`}
      disabled={pending}
      onClick={() => start(async () => void (await setBookmark({ entityType: "lesson", entityId: lessonId, list, on: false })))}
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}
