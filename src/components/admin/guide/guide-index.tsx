"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { id: string; number: number; title: string };

/** Index beside the guide, which marks the chapter being read; on small screens, a list to choose from. */
export function GuideIndex({ parts }: { parts: { part: string; chapters: Item[] }[] }) {
  const [current, setCurrent] = useState(parts[0].chapters[0].id);

  useEffect(() => {
    const sections = parts.flatMap((p) => p.chapters).map((c) => document.getElementById(c.id)).filter((e) => e !== null);
    // The chapter being read is the one that crosses the upper part of the window.
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)), { rootMargin: "-20% 0px -75% 0px" });
    sections.forEach((s) => seen.observe(s));
    return () => seen.disconnect();
  }, [parts]);

  // Moves only the index: scrollIntoView would move the page too.
  useEffect(() => {
    const link = document.querySelector<HTMLElement>(`[data-guide-link="${current}"]`);
    const box = link?.closest("nav");
    if (!link || !box) return;
    const [l, b] = [link.getBoundingClientRect(), box.getBoundingClientRect()];
    if (l.top < b.top || l.bottom > b.bottom) box.scrollTop += l.top - b.top - b.height / 3;
  }, [current]);

  return (
    <>
      <div className="sticky top-16 z-10 -mx-4 border-b border-ink-100 bg-white px-4 py-3 shadow-sm sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-8 lg:px-8 xl:hidden">
        <label htmlFor="guia-capitulo" className="sr-only">Ir para o capítulo</label>
        <select
          id="guia-capitulo"
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            document.getElementById(e.target.value)?.scrollIntoView();
          }}
          className="h-11 w-full rounded-md border border-ink-200 bg-white px-3 text-base font-semibold text-ink-900"
        >
          {parts.map((p) => (
            <optgroup key={p.part} label={p.part}>
              {p.chapters.map((c) => <option key={c.id} value={c.id}>{c.number}. {c.title}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <nav aria-label="Índice do guia" className="sticky top-6 hidden max-h-[calc(100dvh-3rem)] w-64 shrink-0 self-start overflow-y-auto pr-2 xl:block">
        {parts.map((p) => (
          <div key={p.part} className="mb-5">
            <p className="mb-1.5 text-sm font-bold text-ink-900">{p.part}</p>
            <ul className="border-l border-ink-200">
              {p.chapters.map((c) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    data-guide-link={c.id}
                    aria-current={current === c.id ? "true" : undefined}
                    className={cn(
                      "-ml-px flex gap-2 border-l-2 py-1.5 pl-3 text-sm leading-snug",
                      current === c.id ? "border-brand-600 font-semibold text-brand-700" : "border-transparent text-ink-600 hover:text-ink-900",
                    )}
                  >
                    <span className="w-5 shrink-0 tabular-nums">{c.number}</span>
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
