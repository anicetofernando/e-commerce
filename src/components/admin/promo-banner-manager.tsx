"use client";

import { useActionState, useState, useTransition } from "react";
import { emptyWhenSaved, keepValues } from "@/lib/keep-values";
import { Plus } from "lucide-react";
import { Input, Textarea, Select, Label, FieldError, FormAlert } from "@/components/ui/field";
import { DataTable, StatusPill } from "@/components/admin/data-table";
import { RowDeleteButton } from "@/components/admin/row-delete-button";
import { RowEditButton } from "@/components/admin/row-edit-button";
import { SubmitButton } from "@/components/ui/submit-button";
import { createPromoBanner, deletePromoBanner, updatePromoBanner } from "@/actions/admin-content";
import { PROMO_ICON_KEYS, PROMO_GRADIENT_LABELS } from "@/lib/promo-presets";
import type { AuthFormState } from "@/actions/auth";

type PromoBanner = {
  id: string;
  title: string;
  badge: string;
  description: string;
  href: string;
  icon: string;
  gradient: string;
  position: number;
  isActive: boolean;
};

function BannerFields({ state, banner }: { state: AuthFormState; banner?: PromoBanner }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <Label>Título</Label>
        <Input name="title" defaultValue={banner?.title} required />
        <FieldError messages={state?.errors?.title} />
      </div>
      <div>
        <Label>Selo</Label>
        <Input name="badge" defaultValue={banner?.badge} required />
        <FieldError messages={state?.errors?.badge} />
      </div>
      <div className="sm:col-span-2">
        <Label>Descrição</Label>
        <Textarea name="description" defaultValue={banner?.description} required className="min-h-16" />
        <FieldError messages={state?.errors?.description} />
      </div>
      <div>
        <Label>Destino</Label>
        <Input name="href" defaultValue={banner?.href} placeholder="/loja?categoria=..." required />
        <FieldError messages={state?.errors?.href} />
      </div>
      <div>
        <Label>Posição (ordem)</Label>
        <Input name="position" type="number" min="0" defaultValue={banner?.position ?? 0} />
      </div>
      <div>
        <Label>Ícone</Label>
        <Select name="icon" defaultValue={banner?.icon ?? PROMO_ICON_KEYS[0]}>
          {PROMO_ICON_KEYS.map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label>Cor</Label>
        <Select name="gradient" defaultValue={banner?.gradient ?? "laranja"}>
          {Object.entries(PROMO_GRADIENT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex items-center pt-6">
        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" name="isActive" defaultChecked={banner?.isActive ?? true} className="h-4 w-4 accent-brand-600" />
          Ativo
        </label>
      </div>
    </div>
  );
}

function NewBannerForm({ onDone }: { onDone: () => void }) {
  const [state, formAction] = useActionState(createPromoBanner, undefined);
  return (
    <form action={formAction} onReset={emptyWhenSaved(state)} className="space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-5">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      <BannerFields state={state} />
      <div className="flex gap-2">
        <SubmitButton size="sm">Criar Banner</SubmitButton>
        <button type="button" onClick={onDone} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
          Cancelar
        </button>
      </div>
    </form>
  );
}

function EditBannerForm({ banner, onDone }: { banner: PromoBanner; onDone: () => void }) {
  const boundUpdate = updatePromoBanner.bind(null, banner.id);
  const [state, formAction] = useActionState(boundUpdate, undefined);
  return (
    <form action={formAction} onReset={keepValues} className="space-y-3 border-t border-ink-100 bg-ink-50/40 p-5">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      <BannerFields state={state} banner={banner} />
      <div className="flex gap-2">
        <SubmitButton size="sm">Guardar</SubmitButton>
        <button type="button" onClick={onDone} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
          Fechar
        </button>
      </div>
    </form>
  );
}

export function PromoBannerManager({ banners }: { banners: PromoBanner[] }) {
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-5">
      {creating ? (
        <NewBannerForm onDone={() => setCreating(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 py-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:text-brand-600"
        >
          <Plus size={16} /> Novo Banner
        </button>
      )}

      <DataTable
        columns={[{ label: "Promoção" }, { label: "Posição", align: "right" }, { label: "Estado" }, { label: "Ações", align: "right", pinned: true }]}
        empty="Nenhum banner criado ainda."
        rows={banners.map((b) => ({
          id: b.id,
          sort: [b.title, b.position, b.isActive ? "Ativo" : "Inativo"],
          cells: [
            <span key="n" className="font-medium text-ink-900">{b.title}</span>,
            b.position,
            <StatusPill key="s" on={b.isActive} />,
            <div key="a" className="flex items-center justify-end gap-1">
              <RowEditButton open={editingId === b.id} name={b.title} onClick={() => setEditingId(editingId === b.id ? null : b.id)} />
              <RowDeleteButton name={b.title} question={"Eliminar este banner?"} disabled={isPending} onDelete={() => startTransition(() => deletePromoBanner(b.id))} />
            </div>,
          ],
          detail: editingId === b.id && <EditBannerForm banner={b} onDone={() => setEditingId(null)} />,
        }))}
      />
    </div>
  );
}
