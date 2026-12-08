import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";
import { PageShell } from "@/components/page-shell";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin | Analyst Forge" }, robots: { index: false } };

/** Every admin page is behind this server-side role check; the database enforces it again via RLS. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireStaff();
  return (
    <PageShell width="wide">
      <div className="mb-6">
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="text-2xl font-semibold tracking-tight">Content and platform management</h1>
        <p className="mt-1 text-sm text-muted">Signed in as {viewer.profile.role === "admin" ? "an admin" : "an editor"}. Changes are saved immediately and recorded in the audit log.</p>
      </div>
      <AdminNav isAdmin={viewer.profile.role === "admin"} />
      <div className="mt-8">{children}</div>
    </PageShell>
  );
}
