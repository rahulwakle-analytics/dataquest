import { cn } from "@/lib/utils";

export function Ring({ value, size = 64, stroke = 6, tone = "primary", children, label }: { value: number; size?: number; stroke?: number; tone?: "primary" | "success" | "warning"; children?: React.ReactNode; label: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--surface))" strokeWidth={stroke} />
        {/* Skip the arc at 0%: a round line cap would otherwise draw a stray dot. */}
        {v > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`rgb(var(--${tone}))`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${v * c} ${c}`} className="ring-fill transition-[stroke-dasharray] duration-700" />}
      </svg>
      <span className="relative text-sm font-semibold tabular-nums">{children}</span>
    </div>
  );
}

export function StatCard({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-5", className)} aria-label={title}>
      <h2 className="text-xs font-medium text-muted">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card", className)} aria-label={title}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
