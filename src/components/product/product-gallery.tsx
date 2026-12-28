"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { NO_PHOTO } from "@/lib/constants";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useT } from "@/components/i18n";
import { PhotoDialog } from "@/components/ui/photo-dialog";
import { cn } from "@/lib/utils";

/** The part's photo with its other photos below; the big one opens a window to go through them all. */
export function ProductGallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const tr = useT();
  const photos = images.length ? images : [{ url: NO_PHOTO, alt: name }];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const touch = useRef(0);
  const current = photos[active] ?? photos[0];
  const move = (by: number) => setActive((i) => (i + by + photos.length) % photos.length);
  const drawing = (url: string) => url.endsWith(".svg");
  const arrow = "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink-900 shadow-md hover:text-brand-600";

  return (
    <div className="min-w-0">
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-lg border border-ink-100 bg-white"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const by = e.changedTouches[0].clientX - touch.current;
          if (photos.length > 1 && Math.abs(by) > 45) move(by < 0 ? 1 : -1);
        }}
      >
        <button type="button" onClick={() => setZoom(active)} aria-label={`${tr("Ver foto")}: ${tr(name)}`} className="absolute inset-0 cursor-zoom-in">
          <Image src={current.url} alt={current.alt || name} fill sizes="(max-width: 1024px) 100vw, 45vw" className={cn("object-contain", drawing(current.url) ? "p-10" : "p-3")} priority />
          <span className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-md bg-white/95 text-ink-700 shadow"><Expand size={17} aria-hidden /></span>
        </button>
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => move(-1)} aria-label={tr("Foto anterior")} className={cn(arrow, "left-3")}><ChevronLeft size={22} /></button>
            <button type="button" onClick={() => move(1)} aria-label={tr("Foto seguinte")} className={cn(arrow, "right-3")}><ChevronRight size={22} /></button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5 sm:gap-3">
          {photos.map((img, i) => (
            <li key={img.url + i}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${tr("Ver foto")} ${i + 1}`}
                aria-current={i === active}
                className={cn("relative block aspect-square w-full overflow-hidden rounded-md border-2 bg-white", i === active ? "border-brand-600" : "border-ink-100 hover:border-ink-300")}
              >
                <Image src={img.url} alt="" fill sizes="120px" className={drawing(img.url) ? "object-contain p-3" : "object-cover"} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <PhotoDialog photos={photos.map((p) => ({ name, image: p.url }))} current={zoom} setCurrent={setZoom} label={tr(name)} />
    </div>
  );
}
