"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Truck } from "lucide-react";
import { useT } from "@/components/i18n";
import { cn, slugify } from "@/lib/utils";

type Item = { name: string; kind?: string; capacity: string; description: string; specs: string[]; image: string };

/**
 * Cards of machines (or transport vehicles). The whole card opens the quote
 * form with that machine already chosen. With `filter`, buttons by kind.
 */
export function MachineList({ items, service, action, filter = false }: { items: Item[]; service: "aluguer" | "transporte"; action: string; filter?: boolean }) {
  const tr = useT();
  const [kind, setKind] = useState<string | null>(null);
  const kinds = [...new Set(items.map((i) => i.kind ?? ""))].filter(Boolean);
  const shown = items.filter((i) => !kind || i.kind === kind);

  return (
    <>
      {filter && kinds.length > 1 && (
        <div role="group" aria-label={tr("Tipo de máquina")} className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[null, ...kinds].map((k) => (
            <button
              key={k ?? "todas"}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                "h-10 shrink-0 rounded-md border px-3.5 text-sm font-semibold",
                kind === k ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-ink-400",
              )}
            >
              {k ? tr(k) : tr("Todas as máquinas")}
            </button>
          ))}
        </div>
      )}

      <ul className={cn("grid gap-6 sm:grid-cols-2", service === "aluguer" && "lg:grid-cols-3")}>
        {shown.map((m) => (
          <li key={m.name} className="group relative flex flex-col overflow-hidden rounded-lg border border-ink-100 bg-white transition-shadow hover:shadow-lg hover:shadow-ink-900/10">
            <div className="relative aspect-[4/3] border-b border-ink-100 bg-white">
              {m.image ? (
                <Image
                  src={m.image}
                  alt={tr(m.name)}
                  fill
                  sizes="(min-width:1024px) 360px, (min-width:640px) 50vw, 100vw"
                  // Pictures cut out on white are shown whole; photos fill the frame.
                  className={/\.(png|webp)$/.test(m.image) ? "object-contain p-3" : "object-cover"}
                />
              ) : (
                <Truck size={56} strokeWidth={1.25} aria-hidden className="absolute inset-0 m-auto text-ink-300" />
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              {m.kind && <p className="text-sm text-ink-500">{tr(m.kind)}</p>}
              <h3 className="text-lg leading-snug font-bold text-ink-900">
                <Link href={`/cotacao?tipo=${service}&item=${slugify(m.name)}`} className="after:absolute after:inset-0">{tr(m.name)}</Link>
              </h3>
              {m.capacity && (
                <p className="mt-2 text-sm text-ink-600">
                  {tr("Capacidade")}: <span className="font-bold text-ink-900">{tr(m.capacity)}</span>
                </p>
              )}
              <p className="mt-2 leading-relaxed text-ink-600">{tr(m.description)}</p>
              {m.specs.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-sm text-ink-700">
                  {m.specs.map((s) => (
                    <li key={s} className="flex gap-2">
                      <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-brand-600" /> {tr(s)}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-auto flex items-center gap-1.5 pt-5 font-semibold text-brand-600 group-hover:underline">
                {tr(action)} <ArrowRight size={16} aria-hidden />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
