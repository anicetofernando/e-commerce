import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { getAdminProducts } from "@/lib/admin-data";
import { getCategories } from "@/lib/data";
import { formatCurrency, cn } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { LiveFilter } from "@/components/ui/live-filter";
import { ProductRowActions } from "@/components/admin/product-row-actions";

export const metadata: Metadata = { title: "Produtos — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categoria?: string; estado?: string; pagina?: string }>;
}) {
  const params = await searchParams;
  const [{ products, total, page, totalPages }, categories] = await Promise.all([
    getAdminProducts({ q: params.q, category: params.categoria, state: params.estado, page: params.pagina ? Number(params.pagina) : 1 }),
    getCategories(),
  ]);

  function buildHref(p: number) {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.categoria) sp.set("categoria", params.categoria);
    if (params.estado) sp.set("estado", params.estado);
    sp.set("pagina", String(p));
    return `/admin/produtos?${sp.toString()}`;
  }

  return (
    <div>
      <AdminPageHeader
        title="Produtos"
        description={`${total} ${total === 1 ? "produto" : "produtos"}${params.q || params.categoria || params.estado ? " com este filtro" : " no catálogo"}.`}
        action={
          <Button href="/admin/produtos/novo">
            <Plus size={16} /> Novo Produto
          </Button>
        }
      />

      <LiveFilter
        placeholder="Pesquisar por nome, referência, marca..."
        selects={[
          { name: "categoria", label: "Todas as categorias", options: categories.map((c) => ({ value: c.id, label: c.name })) },
          { name: "estado", label: "Todos os estados", options: [{ value: "ativo", label: "Ativos" }, { value: "inativo", label: "Inativos" }] },
        ]}
        className="mb-5 rounded-xl border border-ink-100 bg-white p-4"
      />

      <div className="overflow-hidden rounded-xl border border-ink-100 bg-white">
        {products.length === 0 ? (
          <p className="py-16 text-center text-sm text-ink-500">Nenhum produto encontrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ink-50/60">
                <tr className="text-xs text-ink-500 uppercase">
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Categoria</th>
                  <th className="px-4 py-3 font-semibold">Preço</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-ink-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/produtos/${p.id}`} className="flex items-center gap-3">
                        <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-ink-50">
                          {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="40px" className="object-contain p-1" />}
                        </span>
                        <span className="font-medium text-ink-900 hover:text-brand-600">{p.name}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{p.sku}</td>
                    <td className="px-4 py-3 text-ink-600">{p.category.name}</td>
                    <td className="px-4 py-3 font-medium text-ink-900">{formatCurrency(p.price)}</td>
                    <td className={cn("px-4 py-3 font-medium", p.stockQuantity <= 5 ? "text-red-600" : "text-ink-700")}>
                      {p.stockQuantity}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-xs font-semibold",
                          p.isActive ? "bg-green-50 text-green-700" : "bg-ink-100 text-ink-500",
                        )}
                      >
                        {p.isActive ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ProductRowActions id={p.id} isActive={p.isActive} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
      </div>
    </div>
  );
}
