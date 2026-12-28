"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { logout } from "@/actions/auth";
import { cn } from "@/lib/utils";

/** The name of who is signed in; a click opens "Os meus dados" and "Terminar sessão". */
export function AdminUserMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onPointer = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const item = "flex h-11 w-full items-center gap-2.5 px-4 text-sm font-medium hover:bg-ink-50";
  return (
    <div ref={box} className="relative min-w-0">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-11 max-w-full items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink-900 hover:bg-ink-50"
      >
        <span className="truncate">{name}</span>
        <ChevronDown size={16} className={cn("shrink-0 text-ink-500 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 w-52 overflow-hidden rounded-md border border-ink-200 bg-white py-1 shadow-lg">
          <Link href="/admin/perfil" onClick={() => setOpen(false)} className={cn(item, "text-ink-800")}>
            <UserRound size={16} className="text-ink-500" aria-hidden /> Os meus dados
          </Link>
          <form action={logout}>
            <button type="submit" className={cn(item, "text-red-600")}>
              <LogOut size={16} aria-hidden /> Terminar sessão
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
