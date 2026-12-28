"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Input, Select, Label, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { createBrand, createMachineModel, deleteBrand, deleteMachineModel, updateBrand, updateMachineModel } from "@/actions/admin-catalog";
import { EQUIPMENT_TYPE_LABELS } from "@/lib/constants";
import { emptyWhenSaved, keepValues } from "@/lib/keep-values";
import { cn, slugify } from "@/lib/utils";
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

function BrandCard({ brand }: { brand: Brand }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editingModel, setEditingModel] = useState<string | null>(null);
  const [addingModel, setAddingModel] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="overflow-hidden rounded-xl border border-ink-100 bg-white">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <button type="button" onClick={() => setExpanded((v) => !v)} className="flex flex-1 items-center gap-3 text-left">
          {expanded ? <ChevronUp size={16} className="text-ink-400" /> : <ChevronDown size={16} className="text-ink-400" />}
          <div>
            <p className="font-semibold text-ink-900">{brand.name}</p>
            <p className="text-xs text-ink-400">
              {brand.origin ? `${brand.origin} · ` : ""}
              {brand.machineModels.length} modelo{brand.machineModels.length === 1 ? "" : "s"}
            </p>
          </div>
        </button>
        <RowEditButton open={editing} name={brand.name} onClick={() => setEditing((v) => !v)} />
        <button
          type="button"
          title="Eliminar"
          disabled={isPending}
          onClick={() => {
            if (confirm(`Eliminar a marca "${brand.name}" e todos os seus modelos?`)) {
              startTransition(() => deleteBrand(brand.id));
            }
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {editing && <BrandForm brand={brand} onDone={() => setEditing(false)} />}

      {expanded && (
        <div className="border-t border-ink-100">
          {brand.machineModels.length > 0 && (
            <ul className="divide-y divide-ink-50">
              {brand.machineModels.map((m) => (
                <li key={m.id}>
                  <div className="flex items-center gap-1 px-5 py-2 text-sm">
                  <span className="mr-auto min-w-0 text-ink-700">
                    {m.name} <span className="text-ink-400">({EQUIPMENT_TYPE_LABELS[m.type as keyof typeof EQUIPMENT_TYPE_LABELS]})</span>
                    {(m.yearFrom || m.yearTo) && (
                      <span className="text-ink-400">
                        {" "}
                        · {m.yearFrom ?? ""}–{m.yearTo ?? ""}
                      </span>
                    )}
                  </span>
                  <RowEditButton open={editingModel === m.id} name={m.name} onClick={() => setEditingModel(editingModel === m.id ? null : m.id)} />
                  <button
                    title="Eliminar"
                    type="button"
                    onClick={() => {
                      if (confirm(`Eliminar o modelo "${m.name}"?`)) {
                        startTransition(() => deleteMachineModel(m.id));
                      }
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                  </div>
                  {editingModel === m.id && <ModelForm brandId={brand.id} model={m} onDone={() => setEditingModel(null)} />}
                </li>
              ))}
            </ul>
          )}

          {addingModel ? (
            <ModelForm brandId={brand.id} onDone={() => setAddingModel(false)} />
          ) : (
            <button
              type="button"
              onClick={() => setAddingModel(true)}
              className="flex w-full items-center justify-center gap-1.5 border-t border-ink-50 py-3 text-sm font-semibold text-brand-600 hover:bg-brand-50/40"
            >
              <Plus size={14} /> Adicionar Modelo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function BrandManager({ brands }: { brands: Brand[] }) {
  const [creating, setCreating] = useState(false);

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

      <div className="space-y-3">
        {brands.map((brand) => (
          <BrandCard key={brand.id} brand={brand} />
        ))}
      </div>
    </div>
  );
}
