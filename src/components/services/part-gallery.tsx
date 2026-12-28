"use client";

import { useState } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n";
import { PhotoDialog, type Photo } from "@/components/ui/photo-dialog";

const PREVIEW = 8;

/** Photos of parts; any of them opens a wide window with only the photos, to go through them all. */
export function PartGallery({ photos }: { photos: Photo[] }) {
  const tr = useT();
  const [current, setCurrent] = useState<number | null>(null);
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

      <PhotoDialog photos={photos} current={current} setCurrent={setCurrent} label={tr("Fotos das peças")} />
    </>
  );
}
