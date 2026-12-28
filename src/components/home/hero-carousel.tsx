"use client";

import { useEffect, useState, type FocusEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Truck, ShieldCheck, Headset } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/button-row";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n";

export type HeroSlideData = {
  id: string;
  headlineMain: string;
  headlineHighlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  photoUrl: string;
  photoAlt: string;
  photoCompact: boolean;
};

const INTERVAL_MS = 6500;

function HeroPhotoStack({ slides, active }: { slides: HeroSlideData[]; active: number }) {
  return (
    <div className="pointer-events-none relative flex h-[210px] w-full shrink-0 items-center justify-center sm:h-[300px] lg:h-[380px] lg:w-[520px]">
      {slides.map((s, i) => (
        <Image
          key={s.id}
          src={s.photoUrl}
          alt={s.photoAlt}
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
  if (slides.length <= 1) return null;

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
  if (slideCount <= 1) return null;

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
    const id = setTimeout(() => setActive((i) => (i + 1) % slides.length), INTERVAL_MS);
    return () => clearTimeout(id);
  }, [paused, active, slides.length]);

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
        <div key={slide.id} className="max-w-xl">
          <h1 className="hero-rise text-2xl leading-tight font-black text-ink-900 sm:text-3xl lg:text-4xl">
            {tr(slide.headlineMain)} <span className="text-brand-600">{tr(slide.headlineHighlight)}</span>
          </h1>
          <p className="hero-rise mt-4 max-w-md text-base text-ink-600" style={{ ["--d" as string]: "120ms" }}>{tr(slide.description)}</p>
          <ButtonRow className="hero-rise mt-8" style={{ ["--d" as string]: "240ms" }}>
            <Button href={slide.ctaHref} size="lg">
              {tr(slide.ctaLabel)}
            </Button>
            <Button href="/marcas" size="lg" variant="outline">
              {tr("Encontrar por Máquina")}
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
