import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { getAdminProducts } from "@/lib/admin-data";
import { getCategories } from "@/lib/data";
import { formatCurrency, cn } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DataTable, StatusPill } from "@/components/admin/data-table";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { LiveFilter } from "@/components/ui/live-filter";
import { ProductRowActions } from "@/components/admin/product-row-actions";

export const metadata: Metadata = { title: "Produtos — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categoria?: string; estado?: string; pagina?: string; ordenar?: string }>;
}) {
  const params = await searchParams;
  const [{ products, total, page, totalPages }, categories] = await Promise.all([
    getAdminProducts({ q: params.q, category: params.categoria, state: params.estado, order: params.ordenar, page: params.pagina ? Number(params.pagina) : 1 }),
    getCategories(),
  ]);

  function buildHref(p: number) {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.categoria) sp.set("categoria", params.categoria);
    if (params.estado) sp.set("estado", params.estado);
    if (params.ordenar) sp.set("ordenar", params.ordenar);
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

      <DataTable
        columns={[{ label: "Produto", order: "nome" }, { label: "SKU", order: "sku" }, { label: "Categoria", order: "categoria" }, { label: "Preço", align: "right", order: "preco" }, { label: "Stock", align: "right", order: "stock" }, { label: "Estado", order: "estado" }, { label: "Ações", align: "right", pinned: true }]}
        empty="Nenhum produto encontrado."
        rows={products.map((p) => ({
          id: p.id,
          cells: [
            <Link key="n" href={`/admin/produtos/${p.id}`} className="flex min-w-52 items-center gap-3">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-ink-50">
                {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="40px" className="object-contain p-1" />}
              </span>
              <span className="font-medium text-ink-900 hover:text-brand-600">{p.name}</span>
            </Link>,
            <span key="k" className="whitespace-nowrap">{p.sku}</span>,
            p.category.name,
            <span key="p" className="font-medium whitespace-nowrap text-ink-900">{formatCurrency(p.price)}</span>,
            <span key="q" className={cn("font-medium", p.stockQuantity <= 5 && "text-red-600")}>{p.stockQuantity}</span>,
            <StatusPill key="s" on={p.isActive} />,
            <div key="a" className="flex justify-end"><ProductRowActions id={p.id} isActive={p.isActive} /></div>,
          ],
        }))}
      />

      <div className="mt-6">
        <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
      </div>
    </div>
  );
}
