"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACTIVITIES } from "@/components/novo/activities";

const STEP_MS = 6000;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function prefersReducedMotion() {
  return window.matchMedia(REDUCED_QUERY).matches;
}

/**
 * Full-width hero. With a video URL it plays the video muted in a loop;
 * without one it cross-fades the activity photos with slow camera motion.
 * The four activities rotate in the headline and in the bar at the bottom.
 */
export function HeroVideo({
  videoUrl,
  poster,
  whatsappHref,
}: {
  videoUrl: string;
  poster: string;
  whatsappHref: string;
}) {
  const [active, setActive] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const playing = choice ?? !reduced;
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % ACTIVITIES.length), STEP_MS);
    return () => clearTimeout(t);
  }, [active, playing]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) v.play().catch(() => setChoice(false));
    else v.pause();
  }, [playing]);

  const current = ACTIVITIES[active];

  return (
    <section className="relative isolate flex min-h-[600px] items-end overflow-hidden bg-ink-950 text-white lg:h-[calc(100svh-156px)] lg:max-h-[820px]">
      {/* Media */}
      <div className="absolute inset-0 -z-10">
        {videoUrl ? (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={videoUrl}
            poster={poster}
            autoPlay={!reduced}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
          />
        ) : (
          ACTIVITIES.map((a, i) => (
            <div
              key={a.key}
              className={cn(
                "absolute inset-0 transition-opacity duration-[1400ms] ease-in-out",
                i === active ? "opacity-100" : "opacity-0",
              )}
            >
              <Image
                key={i === active ? `${a.key}-${active}` : a.key}
                src={a.heroPhoto}
                alt=""
                fill
                priority={i === 0}
                sizes="100vw"
                className={cn("object-cover", i === active && playing && "animate-ken-burns")}
              />
            </div>
          ))
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/70 to-ink-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/30" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "linear-gradient(to right, black, transparent 70%)",
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pt-20 pb-8 sm:px-6 lg:px-8 lg:pb-10">
        <div className="max-w-3xl">
          <p className="hero-rise flex items-center gap-3 text-xs font-bold tracking-[0.25em] text-brand-400 uppercase" style={{ ["--d" as string]: "100ms" }}>
            <span className="h-px w-10 bg-brand-500" />
            Equipamento pesado · Moçambique
          </p>

          <h1 className="hero-rise mt-5 text-4xl leading-[1.05] font-black tracking-tight sm:text-5xl lg:text-7xl" style={{ ["--d" as string]: "250ms" }}>
            Mantemos a sua obra
            <br />
            <span className="text-white/60">a trabalhar com </span>
            <span className="relative inline-block min-w-[6ch] text-brand-500">
              <span key={current.key} className="animate-word-in inline-block">
                {current.short.toLowerCase()}
              </span>
            </span>
            <span className="text-brand-500">.</span>
          </h1>

          <p className="hero-rise mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg" style={{ ["--d" as string]: "400ms" }}>
            Venda de peças, aluguer, transporte, manutenção e reparação de máquinas de construção, com entrega e assistência em
            todo o país.
          </p>

          <div className="hero-rise mt-8 flex flex-wrap items-center gap-3" style={{ ["--d" as string]: "550ms" }}>
            <Link
              href="/cotacao"
              className="group flex items-center gap-2 rounded-md bg-brand-600 px-6 py-3.5 text-sm font-bold shadow-lg shadow-brand-900/40 transition-all hover:-translate-y-0.5 hover:bg-brand-500"
            >
              Pedir cotação
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/loja"
              className="rounded-md border border-white/30 bg-white/5 px-6 py-3.5 text-sm font-bold backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:text-ink-900"
            >
              Ver peças
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-3.5 text-sm font-semibold text-white/80 hover:text-white"
            >
              <MessageCircle size={18} className="text-[#4ade80]" /> WhatsApp
            </a>
          </div>
        </div>

        {/* Activities bar */}
        <div className="hero-rise mt-14 flex items-stretch gap-3 lg:mt-20" style={{ ["--d" as string]: "750ms" }}>
          <div className="grid flex-1 grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 backdrop-blur-md lg:grid-cols-4">
            {ACTIVITIES.map((a, i) => (
              <Link
                key={a.key}
                href={a.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={cn(
                  "group relative flex items-center gap-3 bg-ink-950/50 px-4 py-4 transition-colors duration-300 hover:bg-ink-950/30",
                  i === active && "bg-ink-950/20",
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors duration-300",
                    i === active ? "bg-brand-600 text-white" : "bg-white/10 text-white/70",
                  )}
                >
                  <a.icon size={19} />
                </span>
                <span className="min-w-0">
                  <span className={cn("block text-sm font-bold transition-colors", i === active ? "text-white" : "text-white/70")}>
                    {a.title}
                  </span>
                  <span className="hidden truncate text-xs text-white/50 sm:block">{a.cta} →</span>
                </span>
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
                  {i === active && (
                    <span
                      key={`${active}-${playing}`}
                      className={cn("block h-full bg-brand-500", playing ? "animate-progress" : "w-full")}
                      style={{ ["--dur" as string]: `${STEP_MS}ms` }}
                    />
                  )}
                </span>
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            className="hidden w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-white/80 backdrop-blur-md hover:text-white lg:flex"
            aria-label={playing ? "Pausar animação" : "Retomar animação"}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
        </div>
      </div>
    </section>
  );
}
