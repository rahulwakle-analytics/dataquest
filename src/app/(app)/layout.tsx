// Every app page reads per-user data or database content, so it renders per request.
export const dynamic = "force-dynamic";

import { AppChrome } from "@/components/shell/app-chrome";
import type { ShellViewer } from "@/components/shell/sidebar-nav";
import { TimezoneSync } from "@/components/shell/timezone-sync";
import { getViewer, isStaffRole } from "@/lib/auth/session";
import { effectiveStreak } from "@/lib/gamification/levels";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  const shell: ShellViewer = viewer
    ? {
        displayName: viewer.profile.display_name,
        avatarUrl: viewer.profile.avatar_url,
        xp: viewer.profile.xp,
        streak: effectiveStreak(viewer.profile),
        isStaff: isStaffRole(viewer.profile.role),
      }
    : null;
  return (
    <AppChrome viewer={shell}>
      {viewer && <TimezoneSync current={viewer.profile.timezone} />}
      {children}
    </AppChrome>
  );
}
