"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn } from "@/lib/utils";

type Brand = { id: string; name: string; logo?: string };

/** Columns seen at once on a computer; one turn of the loop is never shorter. */
const VISIBLE_COLUMNS = 6;

/** Two rows of brands that always slide, round and round: new brands join the loop, never a third row. */
export function BrandsCarousel({ brands }: { brands: Brand[] }) {
  const tr = useT();
  const track = useRef<HTMLUListElement>(null);
  const paused = useRef(false);

  // One turn fills whole columns (an even number of brands) and at least the
  // width of the screen. It is drawn twice, so the end runs into the start.
  let turn = brands;
  while (turn.length % 2 !== 0 || turn.length < VISIBLE_COLUMNS * 2) turn = [...turn, ...brands];
  const loop = [...turn, ...turn];

  const move = useCallback((columns: number) => {
    const el = track.current;
    const cell = el?.firstElementChild as HTMLElement | null | undefined;
    if (!el || !cell) return;
    const step = columns * cell.getBoundingClientRect().width;
    const turnWidth = el.scrollWidth / 2;
    // First to the same place in the other copy, when this one has no room left; the eye sees no change.
    if (step > 0 && el.scrollLeft >= turnWidth - 1) el.scrollLeft -= turnWidth;
    if (step < 0 && el.scrollLeft + step < -1) el.scrollLeft += turnWidth;
    el.scrollTo({ left: el.scrollLeft + step, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => !paused.current && !document.hidden && move(1), 3000);
    return () => clearInterval(timer);
  }, [move]);

  /** The arrows move half of what is seen: a whole screen could be a full turn, back to the same brands. */
  const half = () => {
    const el = track.current;
    const cell = el?.firstElementChild as HTMLElement | null | undefined;
    return Math.max(1, Math.round((el?.clientWidth ?? 0) / (cell?.offsetWidth || 1) / 2));
  };
  const arrow = "absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-800 shadow-md hover:text-brand-600 sm:flex";
  const pause = () => (paused.current = true);
  const resume = () => (paused.current = false);

  return (
    <div className="relative" onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={resume} onTouchStart={pause} onTouchEnd={() => setTimeout(resume, 4000)}>
      <ul
        ref={track}
        className="grid snap-x snap-mandatory auto-cols-[50%] grid-flow-col grid-rows-2 overflow-x-auto rounded-xl border border-ink-100 bg-white [scrollbar-width:none] sm:auto-cols-[33.3333%] lg:auto-cols-[16.6667%] [&::-webkit-scrollbar]:hidden"
      >
        {loop.map((b, i) => (
          <li
            key={`${b.id}-${i}`}
            aria-hidden={i >= brands.length}
            className={cn("flex h-24 snap-start items-center justify-center border-r border-ink-100 px-6 sm:h-28", i % 2 === 0 && "border-b")}
          >
            {b.logo ? (
              <Image src={b.logo} alt={b.name} width={160} height={80} className="h-auto max-h-12 w-auto max-w-full object-contain sm:max-h-14" />
            ) : (
              <span className="text-center text-lg font-black tracking-tight text-ink-700">{b.name}</span>
            )}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => move(-half())} aria-label={tr("Marcas anteriores")} className={cn(arrow, "left-1 lg:-left-5")}><ChevronLeft size={20} /></button>
      <button type="button" onClick={() => move(half())} aria-label={tr("Mais marcas")} className={cn(arrow, "right-1 lg:-right-5")}><ChevronRight size={20} /></button>
    </div>
  );
}
