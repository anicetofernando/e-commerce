"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ThreadFormState } from "@/actions/quote-thread";
import { Input, Label, Textarea, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatCurrency } from "@/lib/utils";
import { defaultOfferValidity, type OfferItem } from "@/lib/quote";

type Row = { key: number; description: string; quantity: string; unitPrice: string };

const DEFAULT_TERMS = "Preços em meticais (MZN), IVA incluído.\nPrazo de entrega: a combinar.\nPagamento: M-Pesa ou transferência bancária.";

function toRows(items: OfferItem[]): Row[] {
  return items.map((i, n) => ({ key: n, description: i.description, quantity: String(i.quantity), unitPrice: String(i.unitPrice) }));
}

/** Admin form that builds and sends a priced quotation (lines, validity, conditions). */
export function OfferBuilder({
  send,
  starting,
  suggestion,
}: {
  /** Already bound by the page: binding while rendering loops forever when the form is sent before the page has loaded. */
  send: (state: ThreadFormState, formData: FormData) => Promise<ThreadFormState>;
  /** Lines of the last quotation, to revise it. */
  starting: { items: OfferItem[]; terms: string | null } | null;
  /** First line suggested from the request (product name or service). */
  suggestion: string;
}) {
  const [state, action] = useActionState(send, undefined);
  const [rows, setRows] = useState<Row[]>(() =>
    starting?.items.length ? toRows(starting.items) : [{ key: 0, description: suggestion, quantity: "1", unitPrice: "" }],
  );
  const [nextKey, setNextKey] = useState(rows.length);

  const total = rows.reduce((sum, r) => sum + (Number(r.quantity) || 0) * (Number(r.unitPrice) || 0), 0);
  const update = (key: number, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const [defaultValidity] = useState(() => defaultOfferValidity());

  return (
    <form action={action} className="space-y-4">
      <FormAlert message={state?.message} tone={state?.ok ? "success" : "error"} />
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(rows.map((r) => ({ description: r.description, quantity: r.quantity, unitPrice: r.unitPrice })))}
      />

      <div className="space-y-2">
        {rows.map((r, n) => (
          <div key={r.key} className="rounded-lg border border-ink-100 bg-ink-50/40 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-500">Linha {n + 1}</span>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))}
                  className="inline-flex items-center gap-1 text-xs text-ink-400 hover:text-red-600"
                >
                  <Trash2 size={14} />
                  Remover
                </button>
              )}
            </div>
            <Input
              aria-label="Descrição"
              value={r.description}
              onChange={(e) => update(r.key, { description: e.target.value })}
              placeholder="Descrição: peça, serviço, deslocação…"
            />
            <div className="mt-2 grid grid-cols-[minmax(70px,1fr)_minmax(120px,2fr)] items-center gap-2">
              <Input
                aria-label="Quantidade"
                type="number"
                min={0}
                step="any"
                value={r.quantity}
                onChange={(e) => update(r.key, { quantity: e.target.value })}
              />
              <Input
                aria-label="Preço unitário em meticais"
                type="number"
                min={0}
                step="0.01"
                value={r.unitPrice}
                onChange={(e) => update(r.key, { unitPrice: e.target.value })}
                placeholder="Preço unit. (MZN)"
              />
            </div>
            <p className="mt-1.5 text-right text-xs text-ink-500">
              Subtotal:{" "}
              <span className="font-semibold text-ink-800">{formatCurrency((Number(r.quantity) || 0) * (Number(r.unitPrice) || 0))}</span>
            </p>
          </div>
        ))}
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => {
              setRows((all) => [...all, { key: nextKey, description: "", quantity: "1", unitPrice: "" }]);
              setNextKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            <Plus size={16} />
            Adicionar linha
          </button>
          <p className="text-sm">
            Total: <span className="text-lg font-black text-ink-900">{formatCurrency(total)}</span>
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        <div>
          <Label htmlFor="validUntil">Válida até</Label>
          <Input id="validUntil" name="validUntil" type="date" className="max-w-48" defaultValue={state?.values?.validUntil ?? defaultValidity} />
          <FieldError messages={state?.errors?.validUntil} />
        </div>
        <div>
          <Label htmlFor="terms">Condições (o cliente vê)</Label>
          <Textarea id="terms" name="terms" rows={3} defaultValue={state?.values?.terms ?? starting?.terms ?? DEFAULT_TERMS} />
        </div>
      </div>

      <SubmitButton className="w-full" pendingLabel="A enviar…">
        {starting ? "Enviar cotação atualizada" : "Enviar cotação ao cliente"}
      </SubmitButton>
      <p className="text-xs text-ink-500">O cliente recebe a cotação por email e na área de cliente, onde a pode aceitar, recusar ou imprimir.</p>
    </form>
  );
}
