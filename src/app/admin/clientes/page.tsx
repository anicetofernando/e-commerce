import type { Metadata } from "next";
import Link from "next/link";
import { getAdminCustomers } from "@/lib/admin-data";
import { formatDate } from "@/lib/utils";
import { LiveFilter } from "@/components/ui/live-filter";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Clientes — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; pagina?: string; ordenar?: string }>;
}) {
  const params = await searchParams;
  const { customers, total, page, totalPages } = await getAdminCustomers({
    q: params.q,
    order: params.ordenar,
    page: params.pagina ? Number(params.pagina) : 1,
  });

  function buildHref(p: number) {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.ordenar) sp.set("ordenar", params.ordenar);
    sp.set("pagina", String(p));
    return `/admin/clientes?${sp.toString()}`;
  }

  return (
    <div>
      <AdminPageHeader title="Clientes" description={`${total} cliente${total === 1 ? "" : "s"} registado${total === 1 ? "" : "s"}.`} />

      <LiveFilter placeholder="Pesquisar por nome, email, telefone ou empresa..." className="mb-5 rounded-xl border border-ink-100 bg-white p-4" />

      <DataTable
        columns={[{ label: "Nome", order: "nome" }, { label: "Email", order: "email" }, { label: "Telefone" }, { label: "Empresa", order: "empresa" }, { label: "Registado em", order: "data" }, { label: "Encomendas", align: "right", order: "encomendas" }]}
        empty="Nenhum cliente encontrado."
        rows={customers.map((c) => ({
          id: c.id,
          cells: [
            <Link key="n" href={`/admin/clientes/${c.id}`} className="font-medium whitespace-nowrap text-ink-900 hover:text-brand-600">{c.name}</Link>,
            c.email,
            <span key="t" className="whitespace-nowrap">{c.phone ?? "—"}</span>,
            c.company ?? "—",
            <span key="d" className="whitespace-nowrap">{formatDate(c.createdAt)}</span>,
            c._count.orders,
          ],
        }))}
      />

      <div className="mt-6">
        <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
      </div>
    </div>
  );
}
