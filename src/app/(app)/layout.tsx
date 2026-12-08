import { AppChrome } from "@/components/shell/app-chrome";
import type { ShellViewer } from "@/components/shell/sidebar-nav";
import { getViewer, isStaffRole } from "@/lib/auth/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  const shell: ShellViewer = viewer
    ? {
        displayName: viewer.profile.display_name,
        avatarUrl: viewer.profile.avatar_url,
        xp: viewer.profile.xp,
        streak: viewer.profile.current_streak,
        isStaff: isStaffRole(viewer.profile.role),
      }
    : null;
  return <AppChrome viewer={shell}>{children}</AppChrome>;
}
