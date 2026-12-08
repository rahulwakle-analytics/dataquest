import { inputClass } from "@/components/forms/field";
import { cn } from "@/lib/utils";

type Base = { label: string; name: string; hint?: string; className?: string; uid?: string };

export function TextInput({ label, name, hint, className, uid, ...rest }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `f-${uid ?? "x"}-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input id={id} name={name} className={inputClass} aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextArea({ label, name, hint, className, uid, mono, ...rest }: Base & { mono?: boolean } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = `f-${uid ?? "x"}-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <textarea id={id} name={name} className={cn(inputClass, "min-h-[90px] py-2", mono && "font-mono text-[13px]")} aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Select({ label, name, options, className, uid, ...rest }: Base & { options: { value: string; label: string }[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = `f-${uid ?? "x"}-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <select id={id} name={name} className={inputClass} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
