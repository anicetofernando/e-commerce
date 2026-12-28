import type { Metadata } from "next";
import Link from "next/link";
import { getAdminOrders } from "@/lib/admin-data";
import { formatCurrency, formatDateTime, cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Encomendas — Admin" };
export const dynamic = "force-dynamic";

const STATUSES = Object.keys(ORDER_STATUS_LABELS) as (keyof typeof ORDER_STATUS_LABELS)[];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; pagina?: string; ordenar?: string }>;
}) {
  const params = await searchParams;
  const { orders, total, page, totalPages } = await getAdminOrders({
    status: params.status,
    order: params.ordenar,
    page: params.pagina ? Number(params.pagina) : 1,
  });

  function buildHref(p: number) {
    const sp = new URLSearchParams();
    if (params.status) sp.set("status", params.status);
    if (params.ordenar) sp.set("ordenar", params.ordenar);
    sp.set("pagina", String(p));
    return `/admin/encomendas?${sp.toString()}`;
  }

  return (
    <div>
      <AdminPageHeader title="Encomendas" description={`${total} encomenda${total === 1 ? "" : "s"} no total.`} />

      <div className="mb-5 flex flex-wrap gap-2">
        <Link
          href="/admin/encomendas"
          className={cn(
            "rounded-full px-3.5 py-1.5 text-sm font-medium",
            !params.status ? "bg-ink-900 text-white" : "bg-white text-ink-600 ring-1 ring-ink-200 hover:ring-ink-300",
          )}
        >
          Todas
        </Link>
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/encomendas?status=${s}`}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium",
              params.status === s ? "bg-ink-900 text-white" : "bg-white text-ink-600 ring-1 ring-ink-200 hover:ring-ink-300",
            )}
          >
            {ORDER_STATUS_LABELS[s]}
          </Link>
        ))}
      </div>

      <DataTable
        columns={[{ label: "Nº Encomenda", order: "numero" }, { label: "Cliente", order: "cliente" }, { label: "Data", order: "data" }, { label: "Pagamento", order: "pagamento" }, { label: "Estado", order: "estado" }, { label: "Total", align: "right", order: "total" }]}
        empty="Nenhuma encomenda encontrada."
        rows={orders.map((order) => ({
          id: order.id,
          cells: [
            <Link key="n" href={`/admin/encomendas/${order.id}`} className="font-semibold whitespace-nowrap text-brand-600 hover:text-brand-700">{order.orderNumber}</Link>,
            <div key="c">
              <p className="text-ink-900">{order.customerName}</p>
              <p className="text-xs whitespace-nowrap text-ink-500">{order.customerEmail}</p>
            </div>,
            <span key="d" className="whitespace-nowrap">{formatDateTime(order.createdAt)}</span>,
            order.paymentStatus,
            <span key="s" className={cn("rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset", ORDER_STATUS_STYLES[order.status])}>{ORDER_STATUS_LABELS[order.status]}</span>,
            <span key="t" className="font-semibold whitespace-nowrap text-ink-900">{formatCurrency(order.total)}</span>,
          ],
        }))}
      />

      <div className="mt-6">
        <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
      </div>
    </div>
  );
}
