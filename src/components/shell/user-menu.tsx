"use client";

import Link from "next/link";
import { LogOut, Shield, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/lib/auth/actions";
import type { ShellViewer } from "./sidebar-nav";

export function Avatar({ name, url, size = 32 }: { name: string; url: string | null; size?: number }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span aria-hidden className="grid place-items-center rounded-full bg-gradient-to-br from-primary to-secondary font-semibold text-primary-foreground" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials || "?"}
    </span>
  );
}

export function UserMenu({ viewer }: { viewer: NonNullable<ShellViewer> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button className="focus-ring rounded-full" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen((o) => !o)}>
        <Avatar name={viewer.displayName} url={viewer.avatarUrl} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-11 w-56 animate-fade-in rounded-xl border border-border bg-card p-1.5 shadow-xl">
          <p className="truncate px-3 py-2 text-sm font-medium">{viewer.displayName}</p>
          <div className="my-1 h-px bg-border" />
          <Link role="menuitem" href="/profile" onClick={() => setOpen(false)} className="focus-ring flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface">
            <User className="size-4" aria-hidden /> Profile and settings
          </Link>
          {viewer.isStaff && (
            <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} className="focus-ring flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface">
              <Shield className="size-4" aria-hidden /> Admin dashboard
            </Link>
          )}
          <form action={signOut}>
            <button role="menuitem" type="submit" className="focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-surface">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
