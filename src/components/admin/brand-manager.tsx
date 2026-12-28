"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { Plus, ChevronDown } from "lucide-react";
import { Input, Select, Label, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { createBrand, createMachineModel, deleteBrand, deleteMachineModel, updateBrand, updateMachineModel } from "@/actions/admin-catalog";
import { EQUIPMENT_TYPE_LABELS } from "@/lib/constants";
import { emptyWhenSaved, keepValues } from "@/lib/keep-values";
import { cn, slugify } from "@/lib/utils";
import { DataTable } from "@/components/admin/data-table";
import { RowDeleteButton } from "@/components/admin/row-delete-button";
import { RowEditButton } from "@/components/admin/row-edit-button";
import { useFormReset } from "@/components/ui/use-form-reset";

type MachineModel = { id: string; name: string; type: string; yearFrom: number | null; yearTo: number | null };
type Brand = { id: string; name: string; slug: string; origin: string | null; machineModels: MachineModel[] };

function BrandForm({ brand, onDone }: { brand?: Brand; onDone: () => void }) {
  const [state, formAction] = useActionState(brand ? updateBrand.bind(null, brand.id) : createBrand, undefined);
  const [slug, setSlug] = useState(brand?.slug ?? "");
  const slugField = useRef<HTMLInputElement>(null);
  useFormReset(slugField, () => setSlug(""));

  return (
    <form
      action={formAction}
      onReset={brand ? keepValues : emptyWhenSaved(state)}
      className={cn("grid gap-3 p-5 sm:grid-cols-3", brand ? "border-t border-ink-100 bg-ink-50/40" : "rounded-xl border border-brand-200 bg-brand-50/40")}
    >
      <div className="empty:hidden sm:col-span-3">
        <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      </div>
      <div>
        <Label>Nome</Label>
        {/* The address of a brand already on the site stays as it is, so links to it keep working. */}
        <Input name="name" defaultValue={brand?.name} required onChange={(e) => !brand && setSlug(slugify(e.target.value))} />
        <FieldError messages={state?.errors?.name} />
      </div>
      <div>
        <Label>Slug</Label>
        <Input name="slug" ref={slugField} value={slug} onChange={(e) => setSlug(e.target.value)} required />
        <FieldError messages={state?.errors?.slug} />
      </div>
      <div>
        <Label>Origem (opcional)</Label>
        <Input name="origin" defaultValue={brand?.origin ?? ""} placeholder="Ex: EUA, Japão, Suécia..." />
      </div>
      <div className="flex gap-2 sm:col-span-3">
        <SubmitButton size="sm">{brand ? "Guardar" : "Criar Marca"}</SubmitButton>
        <button type="button" onClick={onDone} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
          Fechar
        </button>
      </div>
    </form>
  );
}

function ModelForm({ brandId, model, onDone }: { brandId: string; model?: MachineModel; onDone: () => void }) {
  const [state, formAction] = useActionState(model ? updateMachineModel.bind(null, model.id) : createMachineModel, undefined);

  return (
    <form action={formAction} onReset={model ? keepValues : emptyWhenSaved(state)} className="grid gap-3 border-t border-ink-100 bg-ink-50/50 p-4 sm:grid-cols-4">
      <input type="hidden" name="brandId" value={brandId} />
      <div className="empty:hidden sm:col-span-4">
        <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      </div>
      <div>
        <Label>Modelo</Label>
        <Input name="name" defaultValue={model?.name} required />
        <FieldError messages={state?.errors?.name} />
      </div>
      <div>
        <Label>Tipo</Label>
        <Select name="type" defaultValue={model?.type} required>
          {Object.entries(EQUIPMENT_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label>Ano Desde</Label>
        <Input name="yearFrom" type="number" defaultValue={model?.yearFrom ?? ""} />
      </div>
      <div>
        <Label>Ano Até</Label>
        <Input name="yearTo" type="number" defaultValue={model?.yearTo ?? ""} />
      </div>
      <div className="flex gap-2 sm:col-span-4">
        <SubmitButton size="sm">{model ? "Guardar" : "Adicionar Modelo"}</SubmitButton>
        <button type="button" onClick={onDone} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
          Fechar
        </button>
      </div>
    </form>
  );
}

function ModelTable({ brand }: { brand: Brand }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-3 border-t border-ink-100 bg-ink-50/60 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-ink-900">Modelos {brand.name}</p>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700">
            <Plus size={15} /> Adicionar modelo
          </button>
        )}
      </div>
      {adding && <ModelForm brandId={brand.id} onDone={() => setAdding(false)} />}
      <DataTable
        nested
        columns={[{ label: "Modelo" }, { label: "Tipo de máquina", from: "sm" }, { label: "Anos", from: "sm" }, { label: "Ações", align: "right" }]}
        empty="Esta marca ainda não tem modelos."
        rows={brand.machineModels.map((m) => {
          const type = EQUIPMENT_TYPE_LABELS[m.type as keyof typeof EQUIPMENT_TYPE_LABELS];
          return {
            id: m.id,
            cells: [
              <div key="n">
                <p className="font-medium text-ink-900">{m.name}</p>
                <p className="text-xs text-ink-500 sm:hidden">{type}</p>
              </div>,
              type,
              m.yearFrom || m.yearTo ? `${m.yearFrom ?? "…"} – ${m.yearTo ?? "hoje"}` : "—",
              <div key="a" className="flex items-center justify-end gap-1">
                <RowEditButton open={editingId === m.id} name={m.name} onClick={() => setEditingId(editingId === m.id ? null : m.id)} />
                <RowDeleteButton name={m.name} question={`Eliminar o modelo "${m.name}"?`} disabled={isPending} onDelete={() => startTransition(() => deleteMachineModel(m.id))} />
              </div>,
            ],
            detail: editingId === m.id && <ModelForm brandId={brand.id} model={m} onDone={() => setEditingId(null)} />,
          };
        })}
      />
    </div>
  );
}

export function BrandManager({ brands }: { brands: Brand[] }) {
  const [creating, setCreating] = useState(false);
  /** One row open at a time: its models, or its edit form. */
  const [open, setOpen] = useState<{ id: string; view: "models" | "edit" } | null>(null);
  const [isPending, startTransition] = useTransition();
  const toggle = (id: string, view: "models" | "edit") => setOpen(open?.id === id && open.view === view ? null : { id, view });

  return (
    <div className="space-y-4">
      {creating ? (
        <BrandForm onDone={() => setCreating(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 py-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:text-brand-600"
        >
          <Plus size={16} /> Nova Marca
        </button>
      )}

      <DataTable
        columns={[{ label: "Marca" }, { label: "Origem", from: "md" }, { label: "Modelos" }, { label: "Ações", align: "right" }]}
        empty="Ainda não há marcas."
        rows={brands.map((b) => {
          const view = open?.id === b.id ? open.view : null;
          return {
            id: b.id,
            className: view ? "bg-brand-50/40" : undefined,
            cells: [
              <span key="n" className="font-medium text-ink-900">{b.name}</span>,
              b.origin ?? "—",
              <button
                key="m"
                type="button"
                aria-expanded={view === "models"}
                onClick={() => toggle(b.id, "models")}
                className="inline-flex h-8 items-center gap-1 font-semibold whitespace-nowrap text-brand-600 hover:text-brand-700"
              >
                {b.machineModels.length}
                <span className="max-sm:sr-only">{view === "models" ? "Esconder" : "Ver modelos"}</span>
                <ChevronDown size={15} className={cn("transition-transform", view === "models" && "rotate-180")} />
              </button>,
              <div key="a" className="flex items-center justify-end gap-1">
                <RowEditButton open={view === "edit"} name={b.name} onClick={() => toggle(b.id, "edit")} />
                <RowDeleteButton name={b.name} question={`Eliminar a marca "${b.name}" e todos os seus modelos?`} disabled={isPending} onDelete={() => startTransition(() => deleteBrand(b.id))} />
              </div>,
            ],
            detail: view === "models" ? <ModelTable brand={b} /> : view === "edit" ? <BrandForm brand={b} onDone={() => setOpen(null)} /> : undefined,
          };
        })}
      />
    </div>
  );
}
