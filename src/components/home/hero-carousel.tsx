"use client";

import { useEffect, useState, type FocusEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Truck, ShieldCheck, Headset } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/button-row";
import type { HeroSlideData } from "@/lib/hero-slides";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n";

const INTERVAL_MS = 6500;
/** A machine has little to read, and there are many. */
const MACHINE_MS = 4000;
/** With more slides than this, a count and arrows take the place of the dots. */
const MAX_DOTS = 8;

function HeroPhotoStack({ slides, active }: { slides: HeroSlideData[]; active: number }) {
  const tr = useT();
  // Only the photo on screen and those beside it: with every machine here, all at once would slow the page.
  const near = (i: number) => [0, 1, slides.length - 1].includes((i - active + slides.length) % slides.length);
  return (
    <div className="pointer-events-none relative flex h-[210px] w-full shrink-0 items-center justify-center sm:h-[300px] lg:h-[380px] lg:w-[520px]">
      {slides.map((s, i) => near(i) && s.machine && !/\.(png|webp)$/.test(s.photoUrl) ? (
        <div
          key={s.id}
          className={cn(
            "absolute inset-y-0 left-1/2 aspect-[4/3] max-w-full -translate-x-1/2 overflow-hidden rounded-lg bg-ink-100 transition-opacity duration-1000 ease-out",
            i === active ? "opacity-100" : "opacity-0",
          )}
        >
          <Image src={s.photoUrl} alt={i === active ? tr(s.photoAlt) : ""} fill sizes="(min-width:1024px) 510px, 100vw" className="object-cover" />
          {s.machine.stock && <span className="absolute right-2 bottom-2 rounded bg-ink-950/75 px-2 py-1 text-xs text-white">{tr("Foto ilustrativa")}</span>}
        </div>
      ) : near(i) && (
        <Image
          key={s.id}
          src={s.photoUrl}
          alt={i === active ? tr(s.photoAlt) : ""}
          fill
          sizes="(min-width:1024px) 520px, 100vw"
          className={cn(
            "object-contain transition-all duration-1000 ease-out",
            s.photoCompact && "scale-90",
            i === active ? "translate-x-0 scale-100 opacity-100" : "translate-x-8 scale-95 opacity-0",
          )}
          priority={i === 0}
        />
      ))}
    </div>
  );
}

function SlideDots({
  slides,
  active,
  setActive,
  className,
}: {
  slides: HeroSlideData[];
  active: number;
  setActive: (updater: (i: number) => number) => void;
  className?: string;
}) {
  const tr = useT();
  if (slides.length <= 1) return null;

  if (slides.length > MAX_DOTS) {
    const arrow = "flex h-11 w-11 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-600 hover:border-brand-500 hover:text-brand-600";
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <button type="button" onClick={() => setActive((i) => (i - 1 + slides.length) % slides.length)} aria-label={tr("Slide anterior")} className={arrow}>
          <ChevronLeft size={18} />
        </button>
        <span className="min-w-14 text-center text-sm font-semibold text-ink-600 tabular-nums">{active + 1} / {slides.length}</span>
        <button type="button" onClick={() => setActive((i) => (i + 1) % slides.length)} aria-label={tr("Próximo slide")} className={arrow}>
          <ChevronRight size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {slides.map((s, i) => (
        <button
          key={s.id}
          type="button"
          onClick={() => setActive(() => i)}
          aria-label={`Slide ${i + 1}`}
          className={cn(
            "h-2 rounded-full transition-all",
            i === active ? "w-7 bg-brand-600" : "w-2 bg-ink-200 hover:bg-ink-300",
          )}
        />
      ))}
    </div>
  );
}

function HeroArrowNav({ slideCount, setActive }: { slideCount: number; setActive: (updater: (i: number) => number) => void }) {
  const tr = useT();
  if (slideCount <= 1 || slideCount > MAX_DOTS) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setActive((i) => (i - 1 + slideCount) % slideCount)}
        aria-label={tr("Slide anterior")}
        className="absolute top-1/2 left-2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-600 shadow-sm hover:border-brand-500 hover:text-brand-600 min-[1360px]:flex"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        onClick={() => setActive((i) => (i + 1) % slideCount)}
        aria-label={tr("Próximo slide")}
        className="absolute top-1/2 right-2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-600 shadow-sm hover:border-brand-500 hover:text-brand-600 min-[1360px]:flex"
      >
        <ChevronRight size={18} />
      </button>
    </>
  );
}

export function HeroCarousel({ slides, badges }: { slides: HeroSlideData[]; badges: string[] }) {
  const tr = useT();
  const [active, setActive] = useState(0);
  // Only the controls hold the slides: the hero fills the screen, so stopping
  // for a pointer anywhere over it meant they never moved.
  const [paused, setPaused] = useState(false);

  // Starts counting again on every change, so a slide just picked stays its full time.
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = setTimeout(() => setActive((i) => (i + 1) % slides.length), slides[active].machine ? MACHINE_MS : INTERVAL_MS);
    return () => clearTimeout(id);
  }, [paused, active, slides]);

  const hold = {
    onFocus: (e: FocusEvent) => e.target.matches(":focus-visible") && setPaused(true),
    onBlur: () => setPaused(false),
  };

  if (slides.length === 0) return null;

  const slide = slides[active];

  return (
    <div
      className="relative overflow-hidden bg-gradient-to-b from-white to-ink-50 pt-8 pb-8"
      {...hold}
    >
      <HeroArrowNav slideCount={slides.length} setActive={setActive} />

      <div className="container-page relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        <div key={slide.id} className={cn("max-w-xl", slides.some((s) => s.machine) && "max-sm:min-h-128")}>
          <h1 className="hero-rise text-2xl leading-tight font-black text-ink-900 sm:text-3xl lg:text-4xl">
            {slide.machine ? (
              <>
                <span className="block text-lg text-brand-600 sm:text-xl">{tr(slide.headlineMain)}</span> {tr(slide.headlineHighlight)}
              </>
            ) : (
              <>
                {tr(slide.headlineMain)} <span className="text-brand-600">{tr(slide.headlineHighlight)}</span>
              </>
            )}
          </h1>
          {slide.machine?.capacity && (
            <p className="hero-rise mt-4 text-lg text-ink-900" style={{ ["--d" as string]: "80ms" }}>
              {tr("Capacidade")}: <strong>{tr(slide.machine.capacity)}</strong>
            </p>
          )}
          <p className="hero-rise mt-4 max-w-md text-base text-ink-600" style={{ ["--d" as string]: "120ms" }}>{tr(slide.description)}</p>
          <ButtonRow className="hero-rise mt-8" style={{ ["--d" as string]: "240ms" }}>
            <Button href={slide.ctaHref} size="lg">
              {tr(slide.ctaLabel)}
            </Button>
            <Button href={slide.machine ? "/servicos/aluguer#lista" : "/marcas"} size="lg" variant="outline">
              {tr(slide.machine ? "Ver todas as máquinas" : "Encontrar por Máquina")}
            </Button>
          </ButtonRow>

          <div className="hero-rise mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-ink-600" style={{ ["--d" as string]: "360ms" }}>
            <span className="flex items-center gap-2">
              <Truck size={17} className="text-brand-600" /> {tr(badges[0])}
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-brand-600" /> {tr(badges[1])}
            </span>
            <span className="flex items-center gap-2">
              <Headset size={17} className="text-brand-600" /> {tr(badges[2])}
            </span>
          </div>

          <SlideDots slides={slides} active={active} setActive={setActive} className="mt-10 lg:hidden" />
        </div>

        <div className="order-first flex shrink-0 flex-col items-center lg:order-none">
          <HeroPhotoStack slides={slides} active={active} />
          <SlideDots slides={slides} active={active} setActive={setActive} className="mt-2 hidden lg:flex" />
        </div>
      </div>
    </div>
  );
}
