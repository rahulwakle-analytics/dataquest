"use client";

import { useSyncExternalStore } from "react";

import { recordChallengeSolve } from "@/lib/practice/actions";

/**
 * Local progress store for in-browser exercises. Progress is written only after an engine has
 * validated the answer. Practice-challenge solves ("practice-<engine>/<slug>") are also sent to the
 * server, which records them for signed-in learners and grants XP once.
 */
const KEY = "dq:progress:v1";

export type TopicProgress = {
  checks: Record<number, boolean>;
  completedAt?: string;
  /** Practice exercises that passed validation: exercise index → time first solved. */
  exercises?: Record<number, string>;
};
export type ProgressState = Record<string, TopicProgress>;

const EMPTY: ProgressState = {};
let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as ProgressState) : {};
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: ProgressState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep progress in memory for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Record a validated knowledge-check result. A topic completes when every check is correct. */
export function recordCheck(topicId: string, index: number, correct: boolean, total: number) {
  const state = read();
  const prev = state[topicId] ?? { checks: {} };
  const checks = { ...prev.checks, [index]: prev.checks[index] || correct };
  const allCorrect = Array.from({ length: total }, (_, i) => checks[i]).every(Boolean);
  write({
    ...state,
    [topicId]: { ...prev, checks, completedAt: prev.completedAt ?? (allCorrect ? new Date().toISOString() : undefined) },
  });
}

/** Record a practice exercise that passed its test cases. Only the first solve is stored. */
export function recordExercise(topicId: string, index: number) {
  const state = read();
  const prev = state[topicId] ?? { checks: {} };
  const m = /^practice-(sql|excel|python|powerbi)\/([a-z0-9-]+)$/.exec(topicId);
  // Always report to the server: the solve may be local-only from before the learner signed in.
  if (m) void recordChallengeSolve(m[1], m[2]).catch(() => undefined);
  if (prev.exercises?.[index]) return;
  write({ ...state, [topicId]: { ...prev, exercises: { ...prev.exercises, [index]: new Date().toISOString() } } });
}

/** Marks server-recorded solves as solved locally (used when a learner signs in on a new device). */
export function mergeServerSolves(ids: string[]) {
  const state = read();
  let changed = false;
  const next = { ...state };
  for (const id of ids) {
    if (next[id]?.exercises?.[0]) continue;
    next[id] = { ...(next[id] ?? { checks: {} }), exercises: { ...next[id]?.exercises, 0: new Date().toISOString() } };
    changed = true;
  }
  if (changed) write(next);
}

export function isSolved(state: ProgressState, topicId: string, index: number) {
  return Boolean(state[topicId]?.exercises?.[index]);
}

export function resetProgress() {
  write({});
}

export function isComplete(state: ProgressState, topicId: string) {
  return Boolean(state[topicId]?.completedAt);
}
