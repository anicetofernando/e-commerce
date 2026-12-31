"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CalendarDays, Images, MapPin, Pause, Play, Video, Volume2 } from "lucide-react";
import { useT } from "@/components/i18n";
import { PhotoDialog } from "@/components/ui/photo-dialog";
import { PlayMark } from "@/components/ui/play-mark";
import { countMedia, isVideo, mediaPicture, videoFile } from "@/lib/gallery";
import { cn } from "@/lib/utils";

type Album = { id: string; title: string; description: string; category: string; location: string; date: string; photos: string[] };

/** Events of the company: the latest video already playing beside its text (with no video, the latest album with a wide photo), the others with the photo on the left. Each opens all its photos. */
export function AlbumGrid({ albums }: { albums: Album[] }) {
  const tr = useT();
  const [category, setCategory] = useState("");
  const [album, setAlbum] = useState<Album>(albums[0]);
  const [current, setCurrent] = useState<number | null>(null);
  const categories = [...new Set(albums.map((a) => a.category).filter(Boolean))];

  const shown = albums.filter((a) => !category || a.category === category);
  const latest = shown.find((a) => isVideo(a.photos[0])) ?? shown[0];
  const others = shown.filter((a) => a !== latest);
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

      {latest && isVideo(latest.photos[0]) && <FeaturedVideo key={latest.id} album={latest} onOpen={() => open(latest)} covered={current !== null} />}
      {latest && !isVideo(latest.photos[0]) && (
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

/** Plays by itself, without sound as browsers demand, while on screen. */
function FeaturedVideo({ album, onOpen, covered }: { album: Album; onOpen: () => void; covered: boolean }) {
  const tr = useT();
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (covered) return video.pause();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) stopped.current = true;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!stopped.current) video.play().catch(() => {});
    });
    watch.observe(video);
    return () => watch.disconnect();
  }, [covered]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <article className="grid overflow-hidden rounded-lg bg-ink-950 md:grid-cols-2">
      <div className="relative aspect-square">
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="metadata"
          poster={mediaPicture(album.photos[0])}
          aria-label={tr(album.title)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 h-full w-full object-contain"
        >
          <source src={videoFile(album.photos[0])} type="video/mp4" />
          <source src={album.photos[0]} />
        </video>
        <button
          type="button"
          onClick={toggle}
          aria-label={tr(playing ? "Parar o vídeo" : "Continuar o vídeo")}
          className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-full bg-ink-950/75 text-white hover:bg-ink-950"
        >
          {playing ? <Pause size={18} className="fill-current" /> : <Play size={18} className="ml-0.5 fill-current" />}
        </button>
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
        <Details album={album} className="text-2xl sm:text-3xl" dark />
        <button type="button" onClick={onOpen} className="mt-6 flex min-h-11 items-center gap-2 self-start rounded-md bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700">
          {album.photos.length > 1 ? <Images size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
          {tr(album.photos.length > 1 ? "Ver fotos e vídeos" : "Ver com som")}
        </button>
      </div>
    </article>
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

function Details({ album, className, dark = false }: { album: Album; className: string; dark?: boolean }) {
  const tr = useT();
  const icon = dark ? "text-brand-400" : "text-brand-600";
  return (
    <>
      {album.category && <p className={cn("text-sm font-bold", icon)}>{tr(album.category)}</p>}
      <h2 className={cn("mt-1 leading-tight font-bold", dark ? "text-white" : "text-ink-900", className)}>{tr(album.title)}</h2>
      <p className={cn("mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm", dark ? "text-white/80" : "text-ink-600")}>
        <span className="flex items-center gap-1.5"><CalendarDays size={16} aria-hidden className={icon} /> {album.date}</span>
        {album.location && <span className="flex items-center gap-1.5"><MapPin size={16} aria-hidden className={icon} /> {album.location}</span>}
      </p>
      {album.description && <p className={cn("mt-3 leading-relaxed whitespace-pre-line", dark ? "text-white/90" : "text-ink-700")}>{tr(album.description)}</p>}
    </>
  );
}
