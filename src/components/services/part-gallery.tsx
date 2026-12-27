"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

type Photo = { name: string; image: string };
const PREVIEW = 8;

/** Photos of parts; any of them opens a wide window with only the photos, to go through them all. */
export function PartGallery({ photos }: { photos: Photo[] }) {
  const tr = useT();
  const [current, setCurrent] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const open = current !== null;

  const move = useCallback((by: number) => setCurrent((i) => (i === null ? i : (i + by + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // Keeps the small photo of the one on screen in view.
  useEffect(() => {
    if (current === null) return;
    const box = strip.current;
    const thumb = box?.children[current] as HTMLElement | undefined;
    if (box && thumb) box.scrollTo({ left: thumb.offsetLeft - box.clientWidth / 2 + thumb.clientWidth / 2, behavior: "smooth" });
  }, [current]);

  const arrow = "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink-900 shadow-md hover:bg-white hover:text-brand-600";

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {photos.slice(0, PREVIEW).map((p, i) => {
          const more = i === PREVIEW - 1 ? photos.length - PREVIEW : 0;
          return (
            <li key={`${p.image}-${i}`}>
              <button type="button" onClick={() => setCurrent(i)} className="group block w-full text-left" aria-label={`${tr("Ver foto")}: ${tr(p.name)}`}>
                <span className="relative block aspect-[4/3] overflow-hidden rounded-md border border-ink-100 bg-white">
                  <Image src={p.image} alt="" fill sizes="(min-width:1024px) 270px, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  {more > 0 && <span className="absolute inset-0 flex items-center justify-center bg-ink-950/65 text-lg font-bold text-white">+{more} {tr("fotos")}</span>}
                </span>
                <span className="mt-2 block text-sm font-semibold text-ink-900 group-hover:text-brand-600">{tr(p.name)}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        aria-label={tr("Fotos das peças")}
        onClose={() => setCurrent(null)}
        onClick={(e) => e.target === e.currentTarget && setCurrent(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        className="m-auto w-[min(64rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-lg bg-white p-0 shadow-2xl backdrop:bg-ink-950/75"
      >
        {current !== null && (
          <>
            <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-4">
              <p aria-live="polite" className="min-w-0 truncate font-semibold text-ink-900">
                {tr(photos[current].name)} <span className="font-normal text-ink-500">{current + 1} / {photos.length}</span>
              </p>
              <button type="button" onClick={() => setCurrent(null)} aria-label={tr("Fechar")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-600 hover:bg-ink-50">
                <X size={20} />
              </button>
            </div>
            <div
              className="relative aspect-[4/3] max-h-[calc(100dvh-13rem)] w-full bg-ink-50 sm:aspect-video"
              onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                const by = e.changedTouches[0].clientX - touch.current;
                if (Math.abs(by) > 45) move(by < 0 ? 1 : -1);
              }}
            >
              <Image key={photos[current].image} src={photos[current].image} alt={tr(photos[current].name)} fill loading="eager" sizes="(min-width:1024px) 1024px, 100vw" className="object-contain" />
              {photos.length > 1 && (
                <>
                  <button type="button" onClick={() => move(-1)} aria-label={tr("Foto anterior")} className={cn(arrow, "left-3")}><ChevronLeft size={22} /></button>
                  <button type="button" onClick={() => move(1)} aria-label={tr("Foto seguinte")} className={cn(arrow, "right-3")}><ChevronRight size={22} /></button>
                </>
              )}
            </div>
            <div ref={strip} className="relative flex gap-2 overflow-x-auto p-3">
              {photos.map((p, i) => (
                <button
                  key={`${p.image}-${i}`}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={tr(p.name)}
                  aria-current={i === current}
                  className={cn("relative h-16 w-24 shrink-0 overflow-hidden rounded border-2 bg-white", i === current ? "border-brand-600" : "border-transparent opacity-70 hover:opacity-100")}
                >
                  <Image src={p.image} alt="" fill loading="eager" sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
