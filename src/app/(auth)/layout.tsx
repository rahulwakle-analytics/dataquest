import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgb(var(--primary)/0.12),transparent_70%)]" />
      <Logo className="relative mb-8" />
      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">{children}</div>
    </main>
  );
}
