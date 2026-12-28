import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/components/product/product-grid";
import { searchProducts } from "@/lib/data";
import { searchSite } from "@/lib/site-search";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Pesquisar"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

const PARTS_SHOWN = 8;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const tr = await getT();
  const { q: raw } = await searchParams;
  const q = (Array.isArray(raw) ? raw[0] : (raw ?? "")).trim().slice(0, 100);
  const [parts, groups] = q ? await Promise.all([searchProducts({ q }), searchSite(q)]) : [null, []];
  const total = (parts?.total ?? 0) + groups.reduce((n, g) => n + g.entries.length, 0);

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold break-words text-ink-900">{q ? `${tr("Resultados para")} "${q}"` : tr("Pesquisar")}</h1>
      <p className="mt-1 text-sm text-ink-500">
        {!q
          ? tr("Escreva no campo de pesquisa o que procura: peças, máquinas, serviços, marcas ou notícias.")
          : total === 1
            ? tr("1 resultado")
            : `${total} ${tr("resultados")}`}
      </p>

      {q && total === 0 && (
        <div className="mt-8 rounded-lg border border-ink-100 bg-ink-50 p-6 sm:p-8">
          <p className="font-semibold text-ink-900">{tr("Não encontrámos nada com essas palavras.")}</p>
          <p className="mt-1 text-sm text-ink-600">{tr("Tente uma palavra mais curta, ou diga-nos o que precisa e respondemos.")}</p>
          <Button href="/cotacao" className="mt-5">
            {tr("Pedir Cotação")}
          </Button>
        </div>
      )}

      {parts && parts.total > 0 && (
        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-lg font-bold text-ink-900">
              {tr("Peças")} <span className="text-sm font-normal text-ink-500">({parts.total})</span>
            </h2>
            {parts.total > PARTS_SHOWN && (
              <Link href={`/loja?q=${encodeURIComponent(q)}`} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                {tr("Ver todas as peças")} <ArrowRight size={15} />
              </Link>
            )}
          </div>
          <ProductGrid products={parts.products.slice(0, PARTS_SHOWN)} />
        </section>
      )}

      {groups.map((group) => (
        <section key={group.title} className="mt-10">
          <h2 className="mb-2 text-lg font-bold text-ink-900">
            {tr(group.title)} <span className="text-sm font-normal text-ink-500">({group.entries.length})</span>
          </h2>
          <ul className="divide-y divide-ink-100 border-y border-ink-100">
            {group.entries.map((e) => (
              <li key={e.href + e.title}>
                <Link href={e.href} className="group flex items-center gap-4 py-4">
                  {e.image && (
                    <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-ink-50">
                      <Image src={e.image} alt="" fill sizes="80px" className="object-cover" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-xs text-ink-500">{e.kind}</span>
                    <span className="block font-semibold break-words text-ink-900 group-hover:text-brand-600">{e.title}</span>
                    {e.text && <span className="mt-0.5 line-clamp-2 text-sm break-words text-ink-600">{e.text}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Container>
  );
}
