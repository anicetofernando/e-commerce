"use client";

import { useT } from "@/components/i18n";
import { useActionState, useState, useTransition } from "react";
import { Camera, Loader2, Send, X } from "lucide-react";
import type { ThreadFormState } from "@/actions/quote-thread";
import { Textarea, FieldError, FormAlert } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { resizeImage } from "./resize-image";

type Photo = { id: string; blob: Blob; preview: string };
const MAX_PHOTOS = 3;

/** Reply box under a quote's conversation, with up to 3 photos. */
export function MessageComposer({
  action,
  placeholder,
  photosEnabled,
}: {
  action: (state: ThreadFormState, formData: FormData) => Promise<ThreadFormState>;
  placeholder: string;
  photosEnabled: boolean;
}) {
  const tr = useT();
  const [state, dispatch] = useActionState(action, undefined);
  const [isPending, startTransition] = useTransition();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [preparing, setPreparing] = useState(false);
  // After a message goes out, a fresh (empty) box: remounted by its key.
  const [sent, setSent] = useState(0);
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state?.ok) {
      setSent((n) => n + 1);
      setPhotos([]);
    }
  }

  async function addPhotos(list: FileList | null) {
    if (!list) return;
    setPreparing(true);
    const picked = Array.from(list)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, MAX_PHOTOS - photos.length);
    const ready: Photo[] = [];
    for (const file of picked) {
      const blob = await resizeImage(file);
      ready.push({ id: crypto.randomUUID(), blob, preview: URL.createObjectURL(blob) });
    }
    setPhotos((prev) => [...prev, ...ready]);
    setPreparing(false);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.delete("photoPicker");
    photos.forEach((p, i) => formData.append("images", p.blob, `foto-${i + 1}.jpg`));
    startTransition(() => dispatch(formData));
  }

  return (
    <form key={sent} onSubmit={onSubmit} className="space-y-2">
      {state?.message && !state.ok && <FormAlert message={state.message} tone="error" />}
      <Textarea
        name="body"
        rows={3}
        placeholder={placeholder}
        defaultValue={state?.ok ? "" : (state?.values?.body ?? "")}
      />
      <FieldError messages={state?.errors?.body} />
      {photos.length > 0 && (
        <div className="flex gap-2">
          {photos.map((p) => (
            <div key={p.id} className="relative h-16 w-16 overflow-hidden rounded-md border border-ink-200">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a picked file */}
              <img src={p.preview} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setPhotos((prev) => prev.filter((x) => x.id !== p.id))}
                className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink-900/70 text-white"
                aria-label={tr("Remover foto")}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
      <FieldError messages={state?.errors?.images} />
      <div className="flex items-center justify-between gap-2">
        {photosEnabled && photos.length < MAX_PHOTOS ? (
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-brand-600">
            {preparing ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
            {tr("Anexar foto")}
            <input
              type="file"
              name="photoPicker"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                void addPhotos(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        ) : (
          <span />
        )}
        <Button type="submit" size="sm" disabled={isPending || preparing}>
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {tr("Enviar mensagem")}
        </Button>
      </div>
    </form>
  );
}
