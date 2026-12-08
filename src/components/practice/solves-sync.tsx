"use client";

import { useEffect } from "react";
import { getSolvedChallengeIds } from "@/lib/practice/actions";
import { mergeServerSolves } from "@/lib/progress";

/** Brings a signed-in learner's recorded solves into this browser's practice progress. */
export function SolvesSync({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    void getSolvedChallengeIds().then(mergeServerSolves).catch(() => undefined);
  }, [enabled]);
  return null;
}
