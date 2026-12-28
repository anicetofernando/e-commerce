"use client";

import { useState } from "react";
import Image from "next/image";
import { CalendarDays, Images, MapPin, Video } from "lucide-react";
import { useT } from "@/components/i18n";
import { PhotoDialog } from "@/components/ui/photo-dialog";
import { PlayMark } from "@/components/ui/play-mark";
import { countMedia, isVideo, mediaPicture } from "@/lib/gallery";
import { cn } from "@/lib/utils";

type Album = { id: string; title: string; description: string; category: string; location: string; date: string; photos: string[] };

/** Events of the company: the latest with a wide photo, the others with the photo on the left. Each opens all its photos. */
export function AlbumGrid({ albums }: { albums: Album[] }) {
  const tr = useT();
  const [category, setCategory] = useState("");
  const [album, setAlbum] = useState<Album>(albums[0]);
  const [current, setCurrent] = useState<number | null>(null);
  const categories = [...new Set(albums.map((a) => a.category).filter(Boolean))];

  const [latest, ...others] = albums.filter((a) => !category || a.category === category);
  const open = (a: Album) => {
    setAlbum(a);
    setCurrent(0);
  };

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

      {latest && (
        <article>
          <Cover album={latest} onOpen={() => open(latest)} wide />
          <div className="mt-5 max-w-3xl">
            <Details album={latest} className="text-2xl sm:text-3xl" />
          </div>
        </article>
      )}

      {others.length > 0 && (
        <ul className="mt-12 divide-y divide-ink-200 border-t border-ink-200">
          {others.map((a) => (
            <li key={a.id} className="grid gap-4 py-8 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8">
              <Cover album={a} onOpen={() => open(a)} />
              <div>
                <Details album={a} className="text-xl" />
              </div>
            </li>
          ))}
        </ul>
      )}

      <PhotoDialog photos={album.photos.map((image) => ({ name: album.title, image }))} current={current} setCurrent={setCurrent} label={tr("Galeria")} />
    </>
  );
}

function Cover({ album, onOpen, wide = false }: { album: Album; onOpen: () => void; wide?: boolean }) {
  const tr = useT();
  const { photos, videos } = countMedia(album.photos);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${tr(videos === 0 ? "Ver fotos" : photos === 0 ? "Ver vídeos" : "Ver fotos e vídeos")}: ${tr(album.title)}`}
      className={cn("group relative block w-full overflow-hidden rounded-md bg-ink-100", wide ? "aspect-[4/3] sm:aspect-[2/1]" : "aspect-[4/3]")}
    >
      <Image
        src={mediaPicture(album.photos[0])}
        alt=""
        fill
        priority={wide}
        sizes={wide ? "(min-width:1280px) 1180px, 100vw" : "(min-width:640px) 40vw, 100vw"}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
      {isVideo(album.photos[0]) && <PlayMark />}
      <span className="absolute right-3 bottom-3 flex items-center gap-3 rounded bg-ink-950/75 px-2.5 py-1.5 text-sm font-semibold text-white">
        {photos > 0 && <span className="flex items-center gap-1.5"><Images size={15} aria-hidden /> {photos} {tr(photos === 1 ? "foto" : "fotos")}</span>}
        {videos > 0 && <span className="flex items-center gap-1.5"><Video size={16} aria-hidden /> {videos} {tr(videos === 1 ? "vídeo" : "vídeos")}</span>}
      </span>
    </button>
  );
}

function Details({ album, className }: { album: Album; className: string }) {
  const tr = useT();
  return (
    <>
      {album.category && <p className="text-sm font-bold text-brand-600">{tr(album.category)}</p>}
      <h2 className={cn("mt-1 leading-tight font-bold text-ink-900", className)}>{tr(album.title)}</h2>
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-600">
        <span className="flex items-center gap-1.5"><CalendarDays size={16} aria-hidden className="text-brand-600" /> {album.date}</span>
        {album.location && <span className="flex items-center gap-1.5"><MapPin size={16} aria-hidden className="text-brand-600" /> {album.location}</span>}
      </p>
      {album.description && <p className="mt-3 leading-relaxed whitespace-pre-line text-ink-700">{tr(album.description)}</p>}
    </>
  );
}
