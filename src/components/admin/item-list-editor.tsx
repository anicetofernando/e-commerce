"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { uploadAdminImage } from "@/actions/admin-upload";
import { RowEditButton } from "@/components/admin/row-edit-button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export type ItemField = {
  key: string;
  label: string;
  /** `lines` is one item per line; `image` uploads at once and keeps the address. */
  kind: "text" | "long" | "lines" | "image" | "select";
  placeholder?: string;
  max?: number;
  options?: { value: string; label: string }[];
  suggestions?: string[];
};
type Values = Record<string, string>;
type Row = { id: number; open: boolean; values: Values };

/**
 * A list of cards the admin can add to, edit, reorder and delete from.
 * Sent with the form as JSON in one hidden field.
 */
export function ItemListEditor({ name, items, fields, itemLabel, addLabel, max }: { name: string; items: Record<string, unknown>[]; fields: ItemField[]; itemLabel: string; addLabel: string; max: number }) {
  const [rows, setRows] = useState<Row[]>(() =>
    items.map((it, id) => ({
      id,
      open: false,
      values: Object.fromEntries(fields.map((f) => [f.key, Array.isArray(it[f.key]) ? (it[f.key] as string[]).join("\n") : String(it[f.key] ?? "")])),
    })),
  );
  const [nextId, setNextId] = useState(items.length);

  const set = (id: number, key: string, value: string) => setRows((r) => r.map((x) => (x.id === id ? { ...x, values: { ...x.values, [key]: value } } : x)));
  const move = (i: number, by: number) =>
    setRows((r) => {
      const copy = [...r];
      [copy[i], copy[i + by]] = [copy[i + by], copy[i]];
      return copy;
    });
  const imageKey = fields.find((f) => f.kind === "image")?.key;
  const iconButton = "flex h-9 w-9 items-center justify-center rounded text-ink-500 hover:bg-ink-100 disabled:opacity-30";

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={JSON.stringify(rows.map((r) => r.values))} />
      {rows.map((row, i) => {
        const title = row.values.name || `${itemLabel} ${i + 1}`;
        const toggle = () => setRows((r) => r.map((x) => (x.id === row.id ? { ...x, open: !x.open } : x)));
        return (
          <div key={row.id} className="rounded-lg border border-ink-100 bg-white">
            <div className="flex flex-wrap items-center gap-x-2 p-2 sm:flex-nowrap">
              <div className="flex min-w-0 basis-full items-center gap-2 sm:flex-1 sm:basis-0">
                {imageKey && (
                  <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded bg-ink-50">
                    {row.values[imageKey] && <Image src={row.values[imageKey]} alt="" fill sizes="56px" className="object-cover" />}
                  </span>
                )}
                <button
                  type="button"
                  aria-expanded={row.open}
                  onClick={toggle}
                  className="flex min-h-10 min-w-0 flex-1 items-center gap-2 px-1 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold break-words sm:truncate text-ink-900">{title}</span>
                    {row.values.capacity && <span className="block truncate text-xs text-ink-500">{row.values.capacity}</span>}
                  </span>
                </button>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <RowEditButton open={row.open} name={title} onClick={toggle} />
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Subir ${title}`} className={iconButton}><ArrowUp size={15} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Descer ${title}`} className={iconButton}><ArrowDown size={15} /></button>
                <button
                  type="button"
                  onClick={() => confirm(`Apagar "${title}"? Só fica apagado depois de guardar.`) && setRows((r) => r.filter((x) => x.id !== row.id))}
                  aria-label={`Apagar ${title}`}
                  className={cn(iconButton, "hover:bg-red-50 hover:text-red-600")}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            {row.open && (
              <div className="grid gap-4 border-t border-ink-100 p-4 sm:grid-cols-2">
                {fields.map((f) => {
                  const id = `${name}-${row.id}-${f.key}`;
                  const common = { id, value: row.values[f.key] ?? "", placeholder: f.placeholder, maxLength: f.max };
                  return (
                    <div key={f.key} className={cn(["long", "lines", "image"].includes(f.kind) && "sm:col-span-2")}>
                      <Label htmlFor={id}>{f.label}</Label>
                      {f.kind === "select" ? (
                        <Select id={id} value={row.values[f.key]} onChange={(e) => set(row.id, f.key, e.target.value)}>
                          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </Select>
                      ) : f.kind === "image" ? (
                        <ImageField id={id} value={row.values[f.key]} onChange={(v) => set(row.id, f.key, v)} />
                      ) : f.kind === "text" ? (
                        <>
                          <Input {...common} list={f.suggestions && `${id}-list`} onChange={(e) => set(row.id, f.key, e.target.value)} />
                          {f.suggestions && <datalist id={`${id}-list`}>{f.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
                        </>
                      ) : (
                        <Textarea {...common} className="min-h-24" onChange={(e) => set(row.id, f.key, e.target.value)} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      {rows.length < max && (
        <button
          type="button"
          onClick={() => {
            const first = Object.fromEntries(fields.map((f) => [f.key, f.kind === "select" ? (f.options?.[0]?.value ?? "") : ""]));
            setRows((r) => [...r, { id: nextId, open: true, values: first }]);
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

/** Uploads the picture straight away, so many can be changed before saving. */
export function ImageField({ id, value, onChange, name }: { id: string; value: string; onChange: (url: string) => void; name?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    const data = new FormData();
    data.append("file", file);
    const result = await uploadAdminImage("servicos", data).catch(() => ({ error: "Não foi possível enviar a foto. Tente uma foto mais pequena.", url: undefined }));
    if (result.url) onChange(result.url);
    else setError(result.error ?? "Não foi possível enviar a foto.");
    setBusy(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {name && <input type="hidden" name={name} value={value} />}
      <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md border border-ink-100 bg-ink-50">
        {value && <Image src={value} alt="" fill sizes="112px" className="object-cover" />}
      </span>
      <label className={cn("flex h-10 cursor-pointer items-center gap-2 rounded-md border border-ink-200 px-3 text-sm font-semibold text-ink-700 hover:border-brand-500 hover:text-brand-600", busy && "pointer-events-none opacity-60")}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {value ? "Trocar foto" : "Enviar foto"}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {value && <button type="button" onClick={() => onChange("")} className="h-10 px-2 text-sm font-semibold text-red-600 hover:underline">Tirar</button>}
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </div>
  );
}
