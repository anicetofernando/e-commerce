"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { HOME_SECTIONS, type HomeSectionKey } from "@/lib/home-content";

/** When a block stays hidden on the site even though it is on the list. */
const NOTES: Partial<Record<HomeSectionKey, string>> = {
  promocoes: "Só aparece quando há promoções activas",
  clientes: "Só aparece quando há logótipos de clientes",
  testemunhos: "Só aparece quando há testemunhos",
};

/** List of the home page blocks with arrows to move them; the order goes in the form as `sectionOrder`. */
export function SectionOrder({ order }: { order: HomeSectionKey[] }) {
  const [items, setItems] = useState(order);

  const move = (from: number, to: number) => {
    setItems((list) => {
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  };

  const arrow = "flex h-9 w-9 items-center justify-center rounded-md border border-ink-200 text-ink-700 hover:border-brand-500 hover:text-brand-700 disabled:opacity-30";

  return (
    <ol className="divide-y divide-ink-100 rounded-lg border border-ink-100">
      {items.map((key, i) => (
        <li key={key} className="flex items-center gap-3 bg-white px-4 py-2.5">
          <input type="hidden" name="sectionOrder" value={key} />
          <span className="w-5 text-sm font-semibold text-ink-400">{i + 1}</span>
          <span className="flex-1 text-sm font-semibold text-ink-900">
            {HOME_SECTIONS[key]}
            {NOTES[key] && <span className="block text-xs font-normal text-ink-500">{NOTES[key]}</span>}
          </span>
          <button type="button" className={arrow} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Mover ${HOME_SECTIONS[key]} para cima`}>
            <ArrowUp size={16} />
          </button>
          <button type="button" className={arrow} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label={`Mover ${HOME_SECTIONS[key]} para baixo`}>
            <ArrowDown size={16} />
          </button>
        </li>
      ))}
    </ol>
  );
}
