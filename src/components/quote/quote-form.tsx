"use client";

import { useActionState, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Camera, Loader2, Package, X } from "lucide-react";
import { submitQuote } from "@/actions/quotes";
import { Input, Label, Select, Textarea, FieldError, FormAlert } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { MAX_QUOTE_IMAGES, QUOTE_FIELDS, QUOTE_TYPES } from "@/lib/quote";
import type { QuoteType } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";
import { resizeImage } from "./resize-image";

type Photo = { id: string; blob: Blob; preview: string; name: string };

export function QuoteForm({
  initialType,
  product,
  defaults,
  signedIn,
  photosEnabled,
}: {
  photosEnabled: boolean;
  initialType: QuoteType;
  product: { slug: string; name: string; image: string | null } | null;
  defaults: { name?: string; email?: string; phone?: string; company?: string };
  signedIn: boolean;
}) {
  const [state, dispatch] = useActionState(submitQuote, undefined);
  const [isPending, startTransition] = useTransition();
  const [type, setType] = useState<QuoteType>((state?.values?.type as QuoteType) ?? initialType);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [preparing, setPreparing] = useState(false);
  const v = (name: string, fallback = "") => state?.values?.[name] ?? fallback;

  async function addPhotos(list: FileList | null) {
    if (!list) return;
    setPreparing(true);
    const room = MAX_QUOTE_IMAGES - photos.length;
    const picked = Array.from(list).filter((f) => f.type.startsWith("image/")).slice(0, room);
    const ready: Photo[] = [];
    for (const file of picked) {
      const blob = await resizeImage(file);
      ready.push({ id: crypto.randomUUID(), blob, preview: URL.createObjectURL(blob), name: file.name });
    }
    setPhotos((prev) => [...prev, ...ready]);
    setPreparing(false);
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const gone = prev.find((p) => p.id === id);
      if (gone) URL.revokeObjectURL(gone.preview);
      return prev.filter((p) => p.id !== id);
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.delete("photoPicker");
    photos.forEach((p, i) => formData.append("images", p.blob, `foto-${i + 1}.jpg`));
    startTransition(() => dispatch(formData));
  }

  const busy = isPending || preparing;

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      {state?.message && <FormAlert message={state.message} tone="error" />}

      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {product && <input type="hidden" name="productSlug" value={product.slug} />}

      <section>
        <h2 className="mb-3 text-base font-bold text-ink-900">1. O que precisa?</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUOTE_TYPES.map((t) => (
            <label
              key={t.value}
              className={cn(
                "flex cursor-pointer flex-col rounded-lg border p-4 transition-colors",
                type === t.value ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-ink-200 bg-white hover:border-brand-300",
              )}
            >
              <input
                type="radio"
                name="type"
                value={t.value}
                checked={type === t.value}
                onChange={() => setType(t.value)}
                className="sr-only"
              />
              <span className="text-sm font-bold text-ink-900">{t.label}</span>
              <span className="mt-0.5 text-xs text-ink-500">{t.hint}</span>
            </label>
          ))}
        </div>
        <FieldError messages={state?.errors?.type} />
      </section>

      {product && (
        <div className="flex items-center gap-3 rounded-lg border border-ink-100 bg-ink-50/60 p-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white">
            {product.image ? (
              <Image src={product.image} alt={product.name} fill sizes="56px" className="object-contain p-1" />
            ) : (
              <Package className="m-4 text-ink-300" size={24} />
            )}
          </div>
          <div className="text-sm">
            <p className="text-xs text-ink-500">Produto</p>
            <p className="font-semibold text-ink-900">{product.name}</p>
          </div>
        </div>
      )}

      <section>
        <h2 className="mb-1 text-base font-bold text-ink-900">2. Detalhes do pedido</h2>
        <p className="mb-4 text-sm text-ink-500">Tudo opcional, mas quanto mais nos disser, mais rápida e certa será a cotação.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {QUOTE_FIELDS[type].map((field) => (
            <div key={`${type}-${field.name}`}>
              <Label htmlFor={`d_${field.name}`}>{field.label}</Label>
              {field.kind === "select" ? (
                <Select id={`d_${field.name}`} name={`d_${field.name}`} defaultValue={v(`d_${field.name}`)}>
                  <option value="">Escolher…</option>
                  {field.options?.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  id={`d_${field.name}`}
                  name={`d_${field.name}`}
                  type={field.kind}
                  min={field.kind === "number" ? 0 : undefined}
                  placeholder={field.placeholder}
                  defaultValue={v(`d_${field.name}`)}
                />
              )}
            </div>
          ))}
          <div className="sm:col-span-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              name="description"
              rows={5}
              defaultValue={v("description")}
              placeholder="Descreva o que precisa: a peça, a avaria, o trabalho, prazos…"
            />
            <FieldError messages={state?.errors?.description} />
          </div>
        </div>
      </section>

      {photosEnabled && (
      <section>
        <h2 className="mb-1 text-base font-bold text-ink-900">3. Fotos (opcional)</h2>
        <p className="mb-3 text-sm text-ink-500">
          Até {MAX_QUOTE_IMAGES} fotos da peça, da placa de identificação ou da avaria.
        </p>
        <div className="flex flex-wrap gap-3">
          {photos.map((p) => (
            <div key={p.id} className="relative h-24 w-24 overflow-hidden rounded-lg border border-ink-200 bg-ink-50">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a picked file */}
              <img src={p.preview} alt={p.name} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(p.id)}
                className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink-900/70 text-white hover:bg-ink-900"
                aria-label={`Remover ${p.name}`}
              >
                <X size={14} />
              </button>
            </div>
          ))}
          {photos.length < MAX_QUOTE_IMAGES && (
            <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-ink-200 text-xs text-ink-500 hover:border-brand-400 hover:text-brand-600">
              {preparing ? <Loader2 size={20} className="animate-spin" /> : <Camera size={20} />}
              {preparing ? "A preparar" : "Adicionar"}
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
          )}
        </div>
        <FieldError messages={state?.errors?.images} />
      </section>
      )}

      <section>
        <h2 className="mb-3 text-base font-bold text-ink-900">{photosEnabled ? "4" : "3"}. Os seus contactos</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Nome *</Label>
            <Input id="name" name="name" autoComplete="name" defaultValue={v("name", defaults.name)} required />
            <FieldError messages={state?.errors?.name} />
          </div>
          <div>
            <Label htmlFor="company">Empresa</Label>
            <Input id="company" name="company" autoComplete="organization" defaultValue={v("company", defaults.company)} />
          </div>
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v("email", defaults.email)} required />
            <FieldError messages={state?.errors?.email} />
          </div>
          <div>
            <Label htmlFor="phone">Telefone / WhatsApp *</Label>
            <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+258 84 000 0000" defaultValue={v("phone", defaults.phone)} required />
            <FieldError messages={state?.errors?.phone} />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t border-ink-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-500">
          {signedIn
            ? "O pedido fica guardado na sua área de cliente."
            : "Vai receber um código no email para confirmar o pedido e aceder à sua área de cliente. Não precisa de criar conta antes."}
        </p>
        <Button type="submit" size="lg" disabled={busy} className="shrink-0">
          {isPending ? "A enviar…" : "Enviar Pedido"}
        </Button>
      </div>
      {!signedIn && (
        <p className="text-xs text-ink-400">
          Já tem conta?{" "}
          <Link href="/entrar" className="font-semibold text-brand-600 hover:underline">
            Entre primeiro
          </Link>{" "}
          para o pedido ficar logo na sua área de cliente.
        </p>
      )}
    </form>
  );
}
