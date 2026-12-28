"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { emptyWhenSaved, keepValues } from "@/lib/keep-values";
import { Plus } from "lucide-react";
import { Input, Textarea, Label, FieldError, FormAlert } from "@/components/ui/field";
import { DataTable } from "@/components/admin/data-table";
import { RowDeleteButton } from "@/components/admin/row-delete-button";
import { RowEditButton } from "@/components/admin/row-edit-button";
import { SubmitButton } from "@/components/ui/submit-button";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { createCategory, deleteCategory, updateCategory } from "@/actions/admin-catalog";
import { useFormReset } from "@/components/ui/use-form-reset";
import { slugify } from "@/lib/utils";
import type { AuthFormState } from "@/actions/auth";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  position: number;
  _count: { products: number };
};

function CategoryFields({
  state,
  defaults,
}: {
  state: AuthFormState;
  defaults?: { name: string; slug: string; description: string; imageUrl: string; position: number };
}) {
  const [slug, setSlug] = useState(defaults?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!defaults);

  const slugField = useRef<HTMLInputElement>(null);
  useFormReset(slugField, () => {
    setSlug(defaults?.slug ?? "");
    setSlugTouched(!!defaults);
  });

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <Label>Nome</Label>
        <Input
          name="name"
          defaultValue={defaults?.name}
          required
          onChange={(e) => {
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
        <FieldError messages={state?.errors?.name} />
      </div>
      <div>
        <Label>Slug</Label>
        <Input
          name="slug"
          ref={slugField}
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSlugTouched(true);
          }}
          required
        />
        <FieldError messages={state?.errors?.slug} />
      </div>
      <div>
        <Label>Imagem (opcional)</Label>
        <ImageUploadField name="imageUrl" folder="categorias" defaultValue={defaults?.imageUrl} />
      </div>
      <div>
        <Label>Posição</Label>
        <Input name="position" type="number" min="0" defaultValue={defaults?.position ?? 0} />
      </div>
      <div className="sm:col-span-2">
        <Label>Descrição (opcional)</Label>
        <Textarea name="description" defaultValue={defaults?.description} className="min-h-20" />
      </div>
    </div>
  );
}

function NewCategoryForm({ onDone }: { onDone: () => void }) {
  const [state, formAction] = useActionState(createCategory, undefined);

  return (
    <form action={formAction} onReset={emptyWhenSaved(state)} className="space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-5">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      <CategoryFields state={state} />
      <div className="flex gap-2">
        <SubmitButton size="sm">Criar Categoria</SubmitButton>
        <button type="button" onClick={onDone} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
          Cancelar
        </button>
      </div>
    </form>
  );
}

function EditCategoryRow({ category, onDone }: { category: Category; onDone: () => void }) {
  const boundUpdate = updateCategory.bind(null, category.id);
  const [state, formAction] = useActionState(boundUpdate, undefined);

  return (
    <form action={formAction} onReset={keepValues} className="space-y-3 border-t border-ink-100 bg-ink-50/40 p-5">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      <CategoryFields
        state={state}
        defaults={{
          name: category.name,
          slug: category.slug,
          description: category.description ?? "",
          imageUrl: category.imageUrl ?? "",
          position: category.position,
        }}
      />
      <div className="flex gap-2">
        <SubmitButton size="sm">Guardar</SubmitButton>
        <button type="button" onClick={onDone} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
          Fechar
        </button>
      </div>
    </form>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-5">
      {creating ? (
        <NewCategoryForm onDone={() => setCreating(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 py-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:text-brand-600"
        >
          <Plus size={16} /> Nova Categoria
        </button>
      )}

      <DataTable
        columns={[{ label: "Categoria" }, { label: "Endereço" }, { label: "Produtos", align: "right" }, { label: "Posição", align: "right" }, { label: "Ações", align: "right", pinned: true }]}
        empty="Ainda não há categorias."
        rows={categories.map((c) => ({
          id: c.id,
          sort: [c.name],
          cells: [
            <span key="n" className="font-medium text-ink-900">{c.name}</span>,
            `/${c.slug}`,
            c._count.products,
            c.position,
            <div key="a" className="flex items-center justify-end gap-1">
              <RowEditButton open={editingId === c.id} name={c.name} onClick={() => setEditingId(editingId === c.id ? null : c.id)} />
              <RowDeleteButton name={c.name} question={`Eliminar a categoria "${c.name}"?`} disabled={isPending || c._count.products > 0} title={c._count.products > 0 ? "Remova os produtos desta categoria primeiro" : "Eliminar"} onDelete={() => startTransition(() => deleteCategory(c.id))} />
            </div>,
          ],
          detail: editingId === c.id && <EditCategoryRow category={c} onDone={() => setEditingId(null)} />,
        }))}
      />
    </div>
  );
}
