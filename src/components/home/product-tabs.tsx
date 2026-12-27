"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductGrid } from "@/components/product/product-grid";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/lib/types";
import { useT } from "@/components/i18n";

type Tab = { key: string; label: string; href: string; products: ProductCardData[] };

export function ProductTabs({ tabs }: { tabs: Tab[] }) {
  const tr = useT();
  const [active, setActive] = useState(tabs[0]?.key);
  const activeTab = tabs.find((t) => t.key === active) ?? tabs[0];
  if (!activeTab) return null;

  return (
    <div>
      <div className="mb-6 flex border-b border-ink-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={tab.key === activeTab.key}
            onClick={() => setActive(tab.key)}
            className={cn(
              "-mb-px border-b-2 px-3 py-3 text-sm font-semibold sm:px-5",
              tab.key === activeTab.key ? "border-brand-600 text-brand-600" : "border-transparent text-ink-600 hover:text-ink-900",
            )}
          >
            {tr(tab.label)}
          </button>
        ))}
      </div>
      {activeTab.products.length > 0 ? (
        <>
          <ProductGrid products={activeTab.products} />
          <p className="mt-8">
            <Link href={activeTab.href} className="text-sm font-semibold text-brand-600 hover:underline">
              {tr("Ver todas: ")}{tr(activeTab.label).toLowerCase()}
            </Link>
          </p>
        </>
      ) : (
        <p className="py-8 text-ink-600">
          {tr(`De momento não temos ${activeTab.label.toLowerCase().replace(/^(?!peças)/, "peças ")} no catálogo.`)}{" "}
          <Link href="/cotacao?tipo=venda" className="font-semibold text-brand-600 hover:underline">
            {tr("Diga-nos a peça que procura")}
          </Link>
          .
        </p>
      )}
    </div>
  );
}
