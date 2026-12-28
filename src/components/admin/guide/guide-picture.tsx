"use client";

import { useRef } from "react";
import { X, ZoomIn } from "lucide-react";

/** Picture of a screen with the numbers of the steps; opens in its full size. */
export function GuidePicture({ name, alt, width, height }: { name: string; alt: string; width: number; height: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const src = `/guia/${name}.jpg`;
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`Ampliar a imagem: ${alt}`}
        className="group relative block w-full overflow-hidden rounded-lg border border-ink-200 bg-ink-50 shadow-sm hover:border-brand-400"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- already made in the size it is shown */}
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className="h-auto w-full" />
        <span className="absolute right-1.5 bottom-1.5 flex h-8 items-center gap-1.5 rounded-md bg-ink-900/85 px-2 sm:right-2 sm:bottom-2 text-xs font-semibold text-white sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
          <ZoomIn size={15} /> <span className="max-sm:hidden">Ampliar</span>
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[96dvh] w-[min(96vw,1500px)] max-w-none overflow-auto rounded-xl bg-white p-0 backdrop:bg-ink-950/75"
      >
        <div className="sticky top-0 left-0 z-10 flex items-center justify-between gap-3 border-b border-ink-100 bg-white px-4 py-2">
          <p className="min-w-0 truncate text-sm font-semibold text-ink-900">{alt}</p>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Fechar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-600 hover:bg-ink-100">
            <X size={20} />
          </button>
        </div>
        {/* On a phone it keeps a readable size and slides sideways. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- same picture as above */}
        <img src={src} alt={alt} width={width} height={height} loading="lazy" className="h-auto w-full min-w-[760px]" />
      </dialog>
    </>
  );
}
