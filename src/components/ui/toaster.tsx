"use client";

import { CheckCircle2 } from "lucide-react";
import { useToastStore } from "@/lib/toast-store";

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:right-4 sm:left-auto">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2 rounded-md bg-ink-900 px-4 py-3 text-sm font-medium text-white shadow-lg animate-[fade-in-up_0.3s_ease]"
        >
          <CheckCircle2 size={17} className="shrink-0 text-brand-400" />
          {toast.message}
        </div>
      ))}
    </div>
  );
}
