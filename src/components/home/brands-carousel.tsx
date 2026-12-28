"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

type Brand = { id: string; name: string; logo?: string };

/** Two rows of brands. While they fit they stand still; with more, the columns slide by themselves. */
export function BrandsCarousel({ brands }: { brands: Brand[] }) {
  const tr = useT();
  const track = useRef<HTMLUListElement>(null);
  const paused = useRef(false);
  const [slides, setSlides] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSlides(el.scrollWidth > el.clientWidth + 4));
    watch.observe(el);
    return () => watch.disconnect();
  }, [brands.length]);

  /** Moves by columns; past the last one it starts again, and the other way round. */
  const move = (columns: number) => {
    const el = track.current;
    const cell = el?.firstElementChild as HTMLElement | null;
    if (!el || !cell) return;
    const end = el.scrollWidth - el.clientWidth;
    const atEnd = columns > 0 ? el.scrollLeft >= end - 4 : el.scrollLeft <= 4;
    el.scrollTo({ left: atEnd ? (columns > 0 ? 0 : end) : el.scrollLeft + columns * cell.offsetWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (!slides || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => !paused.current && !document.hidden && move(1), 3000);
    return () => clearInterval(timer);
  }, [slides]);

  const page = () => Math.max(1, Math.round((track.current?.clientWidth ?? 0) / ((track.current?.firstElementChild as HTMLElement | null)?.offsetWidth || 1)));
  const arrow = "absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-800 shadow-md hover:text-brand-600 sm:flex";
  const pause = () => (paused.current = true);
  const resume = () => (paused.current = false);

  return (
    <div className="relative" onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={resume} onTouchStart={pause} onTouchEnd={() => setTimeout(resume, 4000)}>
      <ul
        ref={track}
        className="grid snap-x snap-mandatory auto-cols-[50%] grid-flow-col grid-rows-2 overflow-x-auto rounded-xl border border-ink-100 bg-white [scrollbar-width:none] sm:auto-cols-[33.3333%] lg:auto-cols-[16.6667%] [&::-webkit-scrollbar]:hidden"
      >
        {brands.map((b) => (
          <li key={b.id} className="flex h-24 snap-start items-center justify-center border-r border-b border-ink-100 px-6 sm:h-28">
            {b.logo ? (
              <Image src={b.logo} alt={b.name} width={160} height={80} className="h-auto max-h-12 w-auto max-w-full object-contain sm:max-h-14" />
            ) : (
              <span className="text-center text-lg font-black tracking-tight text-ink-700">{b.name}</span>
            )}
          </li>
        ))}
      </ul>
      {slides && (
        <>
          <button type="button" onClick={() => move(-page())} aria-label={tr("Marcas anteriores")} className={cn(arrow, "left-1 lg:-left-5")}><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => move(page())} aria-label={tr("Mais marcas")} className={cn(arrow, "right-1 lg:-right-5")}><ChevronRight size={20} /></button>
        </>
      )}
    </div>
  );
}
