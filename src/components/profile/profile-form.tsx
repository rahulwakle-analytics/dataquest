"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { Field, FormAlert, inputClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { updateProfile } from "@/lib/profile/actions";

type Initial = { display_name: string; username: string | null; bio: string | null; daily_goal_xp: number; weekly_goal_lessons: number; leaderboard_opt_in: boolean };

export function ProfileForm({ initial, email }: { initial: Initial; email: string | null }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  const e = state?.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-8" noValidate>
      {state?.message && <FormAlert tone="success">{state.message}</FormAlert>}
      {state?.error && <FormAlert tone="error">{state.error}</FormAlert>}

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-lg font-semibold">Public profile</legend>
        <Field label="Display name" name="display_name" defaultValue={initial.display_name} required error={e.display_name} hint="Shown on the leaderboard." />
        <Field label="Username" name="username" defaultValue={initial.username ?? ""} error={e.username} hint="Optional. Lowercase letters, numbers and underscores." />
        <Field label="Email" name="email_display" value={email ?? ""} readOnly disabled hint="Used to sign in. Never shown to other learners." />
        <Field label="Short bio" name="bio" error={e.bio} className="sm:col-span-2">
          <textarea id="f-bio" name="bio" defaultValue={initial.bio ?? ""} rows={3} maxLength={280} className={inputClass} aria-invalid={e.bio ? true : undefined} />
        </Field>
      </fieldset>

      <fieldset id="goals" className="grid scroll-mt-24 gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-lg font-semibold">Learning goals</legend>
        <Field label="Daily XP goal" name="daily_goal_xp" error={e.daily_goal_xp}>
          <select id="f-daily_goal_xp" name="daily_goal_xp" defaultValue={String(initial.daily_goal_xp)} className={inputClass}>
            {[
              [20, "Casual: 20 XP (about 10 minutes)"],
              [50, "Regular: 50 XP (about 20 minutes)"],
              [100, "Serious: 100 XP (about 40 minutes)"],
              [200, "Intense: 200 XP (over an hour)"],
            ].map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
            {![20, 50, 100, 200].includes(initial.daily_goal_xp) && <option value={initial.daily_goal_xp}>{initial.daily_goal_xp} XP</option>}
          </select>
        </Field>
        <Field label="Lessons per week" name="weekly_goal_lessons" type="number" min={1} max={50} defaultValue={initial.weekly_goal_lessons} error={e.weekly_goal_lessons} />
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-lg font-semibold">Privacy</legend>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="leaderboard_opt_in" defaultChecked={initial.leaderboard_opt_in} className="mt-0.5 size-4 accent-[rgb(var(--primary))]" />
          <span>
            <span className="font-medium">Show me on the leaderboard</span>
            <span className="block text-muted">Only your display name and XP are shown. Turn this off to stay private.</span>
          </span>
        </label>
      </fieldset>

      <Button type="submit" className="self-start" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden />} Save changes
      </Button>
    </form>
  );
}
