import { cn } from "@/lib/utils";

export function Progress({ value, className, label }: { value: number; className?: string; label: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-surface", className)}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary to-secondary progress-fill transition-[width] duration-500"
        style={{ width: `${v}%` }}
      />
    </div>
  );
}
