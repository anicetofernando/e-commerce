"use client";

import { useActionState, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { emptyWhenSaved, keepValues } from "@/lib/keep-values";
import { Input, Textarea, Label, FieldError, FormAlert } from "@/components/ui/field";
import { MultiPhotoField } from "@/components/admin/multi-photo-field";
import { DataTable, StatusPill } from "@/components/admin/data-table";
import { RowDeleteButton } from "@/components/admin/row-delete-button";
import { RowEditButton } from "@/components/admin/row-edit-button";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteGalleryAlbum } from "@/actions/admin-gallery";
import { MAX_ALBUM_PHOTOS, mediaPicture } from "@/lib/gallery";
import { formatDate } from "@/lib/utils";
import type { AuthFormState } from "@/actions/auth";

type SaveAction = (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
type Album = { id: string; title: string; description: string; category: string; location: string; eventDate: Date; photos: string[]; isActive: boolean; action: SaveAction };

const CATEGORIES = ["Aniversários", "Comemorações", "Eventos", "Equipa", "Obras"];

function AlbumForm({ action, album, onDone }: { action: SaveAction; album?: Album; onDone: () => void }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form
      action={formAction}
      onReset={album ? keepValues : emptyWhenSaved(state)}
      className={album ? "space-y-4 border-t border-ink-100 bg-ink-50/40 p-5" : "space-y-4 rounded-xl border border-brand-200 bg-brand-50/40 p-5"}
    >
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Título</Label>
          <Input name="title" defaultValue={album?.title} maxLength={120} required placeholder="Ex.: Aniversário da empresa" />
          <FieldError messages={state?.errors?.title} />
        </div>
        <div>
          <Label>Tema</Label>
          <Input name="category" defaultValue={album?.category} maxLength={40} list="temas-galeria" placeholder="Ex.: Comemorações" />
          <datalist id="temas-galeria">
            {CATEGORIES.map((c) => <option key={c} value={c} />)}
          </datalist>
          <FieldError messages={state?.errors?.category} />
        </div>
        <div>
          <Label>Data do evento</Label>
          <Input name="eventDate" type="date" required defaultValue={(album?.eventDate ?? new Date()).toISOString().slice(0, 10)} />
          <FieldError messages={state?.errors?.eventDate} />
        </div>
        <div>
          <Label>Local (opcional)</Label>
          <Input name="location" defaultValue={album?.location} maxLength={80} placeholder="Ex.: Oficina da Manga, Beira" />
          <FieldError messages={state?.errors?.location} />
        </div>
        <div className="sm:col-span-2">
          <Label>Descrição</Label>
          <Textarea name="description" defaultValue={album?.description} maxLength={1500} className="min-h-28" />
          <FieldError messages={state?.errors?.description} />
        </div>
      </div>
      <div>
        <Label>Fotos e vídeos (o primeiro é a capa)</Label>
        <MultiPhotoField name="photos" folder="galeria" defaultValue={album?.photos} max={MAX_ALBUM_PHOTOS} />
        <FieldError messages={state?.errors?.photos} />
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input type="checkbox" name="isActive" defaultChecked={album?.isActive ?? true} className="h-4 w-4 accent-brand-600" />
        Mostrar no site
      </label>
      <div className="flex gap-2">
        <SubmitButton size="sm">{album ? "Guardar" : "Publicar álbum"}</SubmitButton>
        <button type="button" onClick={onDone} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
          Fechar
        </button>
      </div>
    </form>
  );
}

export function GalleryManager({ albums, createAction }: { albums: Album[]; createAction: SaveAction }) {
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-5">
      {creating ? (
        <AlbumForm action={createAction} onDone={() => setCreating(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 py-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:text-brand-600"
        >
          <Plus size={16} /> Novo álbum
        </button>
      )}

      <DataTable
        columns={[{ label: "Capa" }, { label: "Evento" }, { label: "Data" }, { label: "Local" }, { label: "Tema" }, { label: "Fotos e vídeos", align: "right" }, { label: "No site" }, { label: "Ações", align: "right", pinned: true }]}
        empty="Ainda não publicou nenhum álbum."
        rows={albums.map((a) => ({
          id: a.id,
          sort: [null, a.title, +a.eventDate, a.location, a.category, a.photos.length, a.isActive ? "Visível" : "Escondido"],
          cells: [
            // eslint-disable-next-line @next/next/no-img-element -- small preview in the panel
            <img key="i" src={mediaPicture(a.photos[0])} alt="" className="h-12 w-16 max-w-none rounded object-cover" />,
            <span key="n" className="font-medium text-ink-900">{a.title}</span>,
            formatDate(a.eventDate),
            a.location || "—",
            a.category || "—",
            a.photos.length,
            <StatusPill key="s" on={a.isActive} yes="Visível" no="Escondido" />,
            <div key="a" className="flex items-center justify-end gap-1">
              <RowEditButton open={editingId === a.id} name={a.title} onClick={() => setEditingId(editingId === a.id ? null : a.id)} />
              <RowDeleteButton name={a.title} question={`Eliminar o álbum "${a.title}" e as suas fotos e vídeos do site?`} disabled={isPending} onDelete={() => startTransition(() => deleteGalleryAlbum(a.id))} />
            </div>,
          ],
          detail: editingId === a.id && <AlbumForm action={a.action} album={a} onDone={() => setEditingId(null)} />,
        }))}
      />
    </div>
  );
}
