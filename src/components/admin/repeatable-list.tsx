"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Input, Textarea } from "@/components/ui/field";

type Pair = { a: string; b: string };
type Row = Pair & { id: number };

/**
 * A list of title + text pairs the admin can add to, delete from and
 * reorder. Sends `${name}_a` and `${name}_b` once per row, in order.
 */
export function RepeatableList({
  name,
  items,
  itemLabel,
  aPlaceholder,
  bPlaceholder,
  aMax,
  bMax,
  max,
  addLabel,
  bTall,
}: {
  name: string;
  items: Pair[];
  itemLabel: string;
  aPlaceholder: string;
  bPlaceholder: string;
  aMax: number;
  bMax: number;
  max: number;
  addLabel: string;
  bTall?: boolean;
}) {
  const [rows, setRows] = useState<Row[]>(() => items.map((it, i) => ({ ...it, id: i })));
  const [nextId, setNextId] = useState(items.length);

  const update = (id: number, patch: Partial<Pair>) => setRows((r) => r.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  const move = (index: number, by: number) =>
    setRows((r) => {
      const to = index + by;
      if (to < 0 || to >= r.length) return r;
      const copy = [...r];
      [copy[index], copy[to]] = [copy[to], copy[index]];
      return copy;
    });

  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={row.id} className="rounded-lg border border-ink-100 bg-ink-50/50 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-ink-700">
              {itemLabel} {i + 1}
            </span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 text-ink-500 hover:bg-white disabled:opacity-30" aria-label="Subir">
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === rows.length - 1}
                className="rounded p-1.5 text-ink-500 hover:bg-white disabled:opacity-30"
                aria-label="Descer"
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                onClick={() => setRows((r) => r.filter((x) => x.id !== row.id))}
                className="flex items-center gap-1 rounded px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} /> Apagar
              </button>
            </div>
          </div>
          <Input name={`${name}_a`} value={row.a} onChange={(e) => update(row.id, { a: e.target.value })} maxLength={aMax} placeholder={aPlaceholder} />
          <Textarea
            name={`${name}_b`}
            value={row.b}
            onChange={(e) => update(row.id, { b: e.target.value })}
            maxLength={bMax}
            placeholder={bPlaceholder}
            className={bTall ? "mt-2 min-h-40" : "mt-2 min-h-24"}
          />
        </div>
      ))}
      {rows.length < max && (
        <button
          type="button"
          onClick={() => {
            setRows((r) => [...r, { id: nextId, a: "", b: "" }]);
            setNextId((n) => n + 1);
          }}
          className="flex items-center gap-2 rounded-md border border-dashed border-ink-300 px-4 py-2.5 text-sm font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700"
        >
          <Plus size={16} /> {addLabel}
        </button>
      )}
    </div>
  );
}
