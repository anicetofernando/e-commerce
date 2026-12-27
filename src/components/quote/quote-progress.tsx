"use client";

import { useT } from "@/components/i18n";
import { Check, X } from "lucide-react";
import type { QuoteStatus } from "@/generated/prisma/enums";
import { QUOTE_PROGRESS, quoteProgressIndex } from "@/lib/quote";
import { cn } from "@/lib/utils";

/** Enviado → Em análise → Cotação recebida → Aceite → Concluída. */
export function QuoteProgress({ status }: { status: QuoteStatus }) {
  const tr = useT();
  const current = quoteProgressIndex(status);
  const declined = status === "RECUSADA";
  return (
    <ol className="grid grid-cols-5 gap-1.5">
      {QUOTE_PROGRESS.map((s, i) => {
        const done = i < current || (i === current && status === "FECHADA");
        const here = i === current && !done;
        const failed = declined && i === 3;
        return (
          <li key={s.status} className="min-w-0">
            <div
              className={cn(
                "h-1.5 rounded-full",
                failed ? "bg-red-500" : done ? "bg-green-500" : here ? "bg-brand-600" : "bg-ink-100",
              )}
            />
            <p
              className={cn(
                "mt-1.5 flex items-center gap-1 truncate text-xs font-semibold",
                failed ? "text-red-600" : done ? "text-green-700" : here ? "text-brand-700" : "text-ink-400",
              )}
            >
              {done && <Check size={12} className="shrink-0" />}
              {failed && <X size={12} className="shrink-0" />}
              <span className="truncate">{failed ? tr("Recusada") : tr(s.label)}</span>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
