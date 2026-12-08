"use client";

import { useEffect } from "react";
import { syncTimezone } from "@/lib/profile/actions";

export function TimezoneSync({ current }: { current: string }) {
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && tz !== current) void syncTimezone(tz);
  }, [current]);
  return null;
}
