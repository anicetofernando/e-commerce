"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Upload, X } from "lucide-react";
import { resizeImage } from "@/components/quote/resize-image";
import { useFormReset } from "@/components/ui/use-form-reset";
import { PlayMark } from "@/components/ui/play-mark";
import { sendVideo } from "@/components/admin/send-video";
import { isVideo, mediaPicture } from "@/lib/gallery";
import { uploadAdminImage } from "@/actions/admin-upload";

/** Several photos and videos chosen at once, sent one by one; the first is the cover. */
export function MultiPhotoField({ name, folder, defaultValue = [], max }: { name: string; folder: string; defaultValue?: string[]; max: number }) {
  const [photos, setPhotos] = useState(defaultValue);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useFormReset(inputRef, () => setPhotos(defaultValue));

  async function add(list: FileList | null) {
    const all = Array.from(list ?? []);
    const files = all.slice(0, max - photos.length);
    const failed: string[] = [];
    let reason = "";
    setError("");
    for (const [i, file] of files.entries()) {
      const sending = `A enviar ${i + 1} de ${files.length}`;
      setProgress(`${sending}…`);
      try {
        if (file.type.startsWith("video/") || /\.(mp4|mov|webm)$/i.test(file.name)) {
          const sent = await sendVideo(file, (how) => setProgress(`${sending}: vídeo, ${how}…`));
          if (sent.url) setPhotos((p) => [...p, sent.url!]);
          else {
            failed.push(file.name);
            reason = sent.error ?? "";
          }
          continue;
        }
        const blob = await resizeImage(file, 2000, 0.85);
        const fd = new FormData();
        fd.append("file", blob, blob === file ? file.name : `${file.name.replace(/\.\w+$/, "")}.jpg`);
        const { url, error: message } = await uploadAdminImage(folder, fd);
        if (url) setPhotos((p) => [...p, url]);
        else {
          failed.push(file.name);
          reason = message ?? "";
        }
      } catch {
        failed.push(file.name);
        reason = "Verifique a internet e tente de novo.";
      }
    }
    setProgress("");
    if (failed.length > 0) setError(`Não foi enviado: ${failed.join(", ")}. ${reason}`);
    else if (all.length > files.length) setError(`Cada álbum leva até ${max} fotos e vídeos.`);
  }

  const move = (i: number, by: number) =>
    setPhotos((p) => {
      const next = [...p];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    });
  const small = "flex h-8 w-8 items-center justify-center rounded text-ink-600 hover:bg-ink-100 disabled:opacity-30";

  return (
    <div>
      {photos.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {photos.map((url, i) => (
            <li key={`${url}-${i}`} className="overflow-hidden rounded-md border border-ink-200 bg-white">
              <input type="hidden" name={name} value={url} />
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- small preview in the panel */}
                <img src={mediaPicture(url)} alt={`${isVideo(url) ? "Vídeo" : "Foto"} ${i + 1}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                {isVideo(url) && <PlayMark small />}
                {i === 0 && <span className="absolute top-1.5 left-1.5 rounded bg-ink-950/75 px-1.5 py-0.5 text-xs font-semibold text-white">Capa</span>}
              </div>
              <div className="flex justify-between">
                <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Mover ${isVideo(url) ? "vídeo" : "foto"} ${i + 1} para trás`}><ArrowLeft size={15} /></button>
                <button type="button" className={small} onClick={() => setPhotos((p) => p.filter((_, x) => x !== i))} aria-label={`Retirar ${isVideo(url) ? "vídeo" : "foto"} ${i + 1}`}><X size={15} /></button>
                <button type="button" className={small} disabled={i === photos.length - 1} onClick={() => move(i, 1)} aria-label={`Mover ${isVideo(url) ? "vídeo" : "foto"} ${i + 1} para a frente`}><ArrowRight size={15} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-ink-300 px-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:text-brand-600 ${progress || photos.length >= max ? "pointer-events-none opacity-60" : ""}`}>
        {progress ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        <span aria-live="polite">{progress || (photos.length >= max ? `Já tem ${max} fotos e vídeos` : "Escolher fotos ou vídeos (pode escolher vários)")}</span>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" multiple className="sr-only" disabled={!!progress || photos.length >= max} onChange={async (e) => {
          const input = e.target;
          await add(input.files);
          input.value = "";
        }} />
      </label>
      <p className="mt-1.5 text-sm text-ink-500">Cada vídeo pode ter até 100 MB (cerca de 2 minutos). Não feche a página enquanto envia.</p>
      {error && <p role="alert" className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}
