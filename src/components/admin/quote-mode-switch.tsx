"use client";

import { useState, useTransition } from "react";
import { FileQuestion, ShoppingCart } from "lucide-react";
import { setQuoteOnlyMode } from "@/actions/admin-settings";
import { cn } from "@/lib/utils";

export function QuoteModeSwitch({ initialEnabled }: { initialEnabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next = !enabled;
    const question = next
      ? "Ativar o modo cotação? Os preços, o carrinho e o checkout deixam de aparecer na loja toda."
      : "Desativar o modo cotação? A loja volta a mostrar preços e a permitir compras online.";
    if (!window.confirm(question)) return;
    startTransition(async () => {
      const result = await setQuoteOnlyMode(next);
      setEnabled(result.enabled);
    });
  }

  return (
    <div
      className={cn(
        "mb-6 flex max-w-2xl flex-wrap items-center justify-between gap-4 rounded-xl border p-5",
        enabled ? "border-brand-200 bg-brand-50" : "border-ink-100 bg-white",
      )}
    >
      <div className="flex items-start gap-3">
        {enabled ? (
          <FileQuestion size={22} className="mt-0.5 shrink-0 text-brand-600" />
        ) : (
          <ShoppingCart size={22} className="mt-0.5 shrink-0 text-ink-500" />
        )}
        <div>
          <p className="text-sm font-bold text-ink-900">
            Modo de venda: {enabled ? "Só cotação" : "Venda online com preços"}
          </p>
          <p className="mt-0.5 text-sm text-ink-600">
            {enabled
              ? "Os preços, o carrinho e o checkout estão escondidos. Os clientes pedem cotação."
              : "Os clientes veem preços e compram online. Produtos marcados \"Só por cotação\" continuam sem preço."}
          </p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Modo só cotação"
        onClick={toggle}
        disabled={isPending}
        className={cn(
          "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
          enabled ? "bg-brand-600" : "bg-ink-300",
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
            enabled ? "translate-x-6" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}
