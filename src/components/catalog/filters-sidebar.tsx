"use client";

import { useEffect, useOptimistic, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input, Label, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import type { CategoryNavData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n";

export type CatalogSearchParams = {
  q?: string;
  categoria?: string;
  marca?: string;
  modelo?: string;
  preco_min?: string;
  preco_max?: string;
  condicao?: string;
  ordenar?: string;
};

const row = "-mx-2 flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-ink-600 hover:bg-ink-50";
const picked = "bg-brand-50 font-semibold text-brand-700";

export function FiltersSidebar({
  categories,
  brands,
  current,
  hidePrices = false,
}: {
  categories: CategoryNavData[];
  brands: { id: string; name: string; slug: string }[];
  current: CatalogSearchParams;
  /** Quote-only mode: no filtering or sorting by a price the customer cannot see. */
  hidePrices?: boolean;
}) {
  const tr = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  // The address says what is chosen; a click shows at once while the parts load.
  const [chosen, choose] = useOptimistic(current, (now, change: Partial<CatalogSearchParams>) => ({ ...now, ...change }));

  // The price range applies by itself shortly after the last digit.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const form = useRef<HTMLFormElement>(null);
  // Cleared elsewhere, the price boxes are emptied too, but never while one is being typed in.
  useEffect(() => {
    for (const name of ["preco_min", "preco_max"] as const) {
      const box = form.current?.elements.namedItem(name);
      if (box instanceof HTMLInputElement && box !== document.activeElement) box.value = current[name] ?? "";
    }
  }, [current]);
  const priceTyped = (form: HTMLFormElement | null) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => form?.requestSubmit(), 500);
  };

  function apply(change: Partial<CatalogSearchParams>) {
    const next = { ...chosen, ...change };
    const params = new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => Boolean(e[1])));
    // A model belongs to its brand.
    if ("marca" in change) params.delete("modelo");
    params.delete("pagina");
    start(() => {
      choose(change);
      router.push(params.size > 0 ? `/loja?${params}` : "/loja", { scroll: false });
    });
  }

  return (
    <form
      ref={form}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        apply({ preco_min: String(data.get("preco_min") ?? ""), preco_max: String(data.get("preco_max") ?? "") });
      }}
      aria-busy={pending}
      className="space-y-6 rounded-lg border border-ink-100 bg-white p-5"
    >
      <div>
        <h3 className="mb-3 text-sm font-bold text-ink-900">{tr("Categoria")}</h3>
        <div className="space-y-0.5">
          <label className={cn(row, !chosen.categoria && picked)}>
            <input
              type="radio"
              name="categoria"
              value=""
              checked={!chosen.categoria}
              onChange={() => apply({ categoria: undefined })}
              className="accent-brand-600"
            />
            {tr("Todas as categorias")}
          </label>
          {categories.map((c) => (
            <label key={c.id} className={cn(row, "justify-between", chosen.categoria === c.slug && picked)}>
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  name="categoria"
                  value={c.slug}
                  checked={chosen.categoria === c.slug}
                  onChange={() => apply({ categoria: c.slug })}
                  className="accent-brand-600"
                />
                {tr(c.name)}
              </span>
              <span className="text-xs text-ink-400">{c.productCount}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-ink-100 pt-5">
        <h3 className="mb-3 text-sm font-bold text-ink-900">{tr("Marca do Equipamento")}</h3>
        <Select name="marca" aria-label={tr("Marca do Equipamento")} value={chosen.marca ?? ""} onChange={(e) => apply({ marca: e.target.value })}>
          <option value="">{tr("Todas as marcas")}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </Select>
      </div>

      {!hidePrices && (
        <div className="border-t border-ink-100 pt-5">
          <h3 className="mb-3 text-sm font-bold text-ink-900">{tr("Preço (MZN)")}</h3>
          <div className="flex items-center gap-2">
            <Input type="number" name="preco_min" placeholder={tr("Mín.")} defaultValue={current.preco_min} min={0} onChange={(e) => priceTyped(e.currentTarget.form)} />
            <span className="text-ink-400">—</span>
            <Input type="number" name="preco_max" placeholder={tr("Máx.")} defaultValue={current.preco_max} min={0} onChange={(e) => priceTyped(e.currentTarget.form)} />
          </div>
        </div>
      )}

      <div className="border-t border-ink-100 pt-5">
        <h3 className="mb-3 text-sm font-bold text-ink-900">{tr("Condição")}</h3>
        <Select name="condicao" aria-label={tr("Condição")} value={chosen.condicao ?? ""} onChange={(e) => apply({ condicao: e.target.value })}>
          <option value="">{tr("Qualquer condição")}</option>
          <option value="NOVO">{tr("Novo")}</option>
          <option value="RECONDICIONADO">{tr("Recondicionado")}</option>
          <option value="USADO">{tr("Usado")}</option>
        </Select>
      </div>

      <div className="border-t border-ink-100 pt-5">
        <Label htmlFor="ordenar">{tr("Ordenar por")}</Label>
        <Select id="ordenar" name="ordenar" value={chosen.ordenar ?? "relevancia"} onChange={(e) => apply({ ordenar: e.target.value === "relevancia" ? undefined : e.target.value })}>
          <option value="relevancia">{tr("Relevância")}</option>
          <option value="recentes">{tr("Mais Recentes")}</option>
          {!hidePrices && (
            <>
              <option value="preco-asc">{tr("Preço: Menor para Maior")}</option>
              <option value="preco-desc">{tr("Preço: Maior para Menor")}</option>
            </>
          )}
          <option value="avaliacao">{tr("Melhor Avaliação")}</option>
        </Select>
      </div>

      <div className="pt-2">
        <Button href="/loja" variant="ghost" size="sm" className="w-full justify-center">
          {tr("Limpar Filtros")}
        </Button>
      </div>
    </form>
  );
}
