"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BrandEntry } from "@/lib/data";
import { BRAND_LOGOS } from "@/lib/brand-logos";
import { EQUIPMENT_TYPE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n";

type Type = BrandEntry["models"][number]["type"];

/** Every brand on its own row: logo on the left, its models in a table on the right. */
export function BrandDirectory({ brands }: { brands: BrandEntry[] }) {
  const tr = useT();
  const [type, setType] = useState<Type | null>(null);
  const types = (Object.keys(EQUIPMENT_TYPE_LABELS) as Type[]).filter((t) => brands.some((b) => b.models.some((m) => m.type === t)));
  const shown = brands
    .map((b) => ({ ...b, models: b.models.filter((m) => !type || m.type === type) }))
    .filter((b) => !type || b.models.length > 0);

  return (
    <>
      <div role="group" aria-label={tr("Tipo de máquina")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {[null, ...types].map((t) => (
          <button
            key={t ?? "todas"}
            type="button"
            aria-pressed={type === t}
            onClick={() => setType(t)}
            className={cn(
              "h-10 shrink-0 rounded-md border px-3.5 text-sm font-semibold",
              type === t ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-ink-400",
            )}
          >
            {t ? tr(EQUIPMENT_TYPE_LABELS[t]) : tr("Todas as máquinas")}
          </button>
        ))}
      </div>

      <div className="mt-6 divide-y divide-ink-100 rounded-lg border border-ink-100 bg-white">
        {shown.map((b) => {
          const logo = BRAND_LOGOS[b.slug];
          return (
            <section key={b.id} aria-label={b.name} className="grid gap-5 p-5 md:grid-cols-[200px_1fr] md:gap-8 md:p-6">
              <div className="flex items-center gap-5 md:block">
                <div className="flex h-16 w-32 shrink-0 items-center md:w-auto">
                  {logo ? (
                    <Image src={logo} alt={b.name} width={160} height={64} className="h-auto max-h-14 w-auto max-w-full object-contain" />
                  ) : (
                    <span className="text-xl font-black text-ink-800">{b.name}</span>
                  )}
                </div>
                <div className="md:mt-3">
                  <h2 className="font-bold text-ink-900">{b.name}</h2>
                  {b.origin && <p className="text-sm text-ink-500">{tr(b.origin)}</p>}
                  {b.parts > 0 && (
                    <Link href={`/loja?marca=${b.slug}`} className="mt-1 inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                      {tr("Ver peças")} ({b.parts}) <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </div>

              {b.models.length > 0 ? (
                <ul className="grid content-start gap-x-8 sm:grid-cols-2">
                  {b.models.map((m) => (
                    <li key={m.id} className="border-b border-ink-100">
                      <Link href={`/loja?marca=${b.slug}&modelo=${m.id}`} className="group flex min-h-14 items-center justify-between gap-3 py-2">
                        <span className="min-w-0">
                          <span className="block font-semibold text-ink-900 group-hover:text-brand-600">{m.name}</span>
                          <span className="block text-sm text-ink-500">
                            {tr(EQUIPMENT_TYPE_LABELS[m.type])}
                            {m.yearFrom ? ` · ${m.yearFrom}${m.yearTo ? `–${m.yearTo}` : "+"}` : ""}
                          </span>
                        </span>
                        <span className="shrink-0 text-sm text-ink-500">
                          {m.parts > 0 ? `${m.parts} ${m.parts === 1 ? tr("peça") : tr("peças")}` : tr("Sob consulta")}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="self-center text-sm text-ink-500">{tr("Peça-nos os modelos desta marca numa cotação.")}</p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
