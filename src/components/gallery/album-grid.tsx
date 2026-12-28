"use client";

import { useState } from "react";
import Image from "next/image";
import { Images } from "lucide-react";
import { useT } from "@/components/i18n";
import { PhotoDialog } from "@/components/ui/photo-dialog";
import { cn } from "@/lib/utils";

type Album = { id: string; title: string; description: string; category: string; date: string; photos: string[] };

/** Events of the company; each card opens all its photos in a wide window. */
export function AlbumGrid({ albums }: { albums: Album[] }) {
  const tr = useT();
  const [category, setCategory] = useState("");
  const [album, setAlbum] = useState<Album>(albums[0]);
  const [current, setCurrent] = useState<number | null>(null);
  const categories = [...new Set(albums.map((a) => a.category).filter(Boolean))];

  return (
    <>
      {categories.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {["", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                "min-h-10 rounded-md border px-4 text-sm font-semibold",
                category === c ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 text-ink-700 hover:border-brand-500 hover:text-brand-600",
              )}
            >
              {c ? tr(c) : tr("Todas")}
            </button>
          ))}
        </div>
      )}

      <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {albums
          .filter((a) => !category || a.category === category)
          .map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => {
                  setAlbum(a);
                  setCurrent(0);
                }}
                aria-label={`${tr("Ver fotos")}: ${tr(a.title)}`}
                className="group block w-full text-left"
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-ink-100">
                  <Image
                    src={a.photos[0]}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 370px, (min-width:640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded bg-ink-950/75 px-2 py-1 text-xs font-semibold text-white">
                    <Images size={14} aria-hidden /> {a.photos.length}
                  </span>
                </span>
                <span className="mt-3 block text-sm text-ink-500">
                  {a.category && <span className="font-bold text-brand-600">{tr(a.category)} · </span>}
                  {a.date}
                </span>
                <span className="mt-1 block text-lg leading-snug font-bold text-ink-900 group-hover:text-brand-700">{tr(a.title)}</span>
              </button>
              {a.description && <p className="mt-1.5 leading-relaxed whitespace-pre-line text-ink-600">{tr(a.description)}</p>}
            </li>
          ))}
      </ul>

      <PhotoDialog photos={album.photos.map((image) => ({ name: album.title, image }))} current={current} setCurrent={setCurrent} label={tr("Galeria")} />
    </>
  );
}
