import { getT } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getUserOrders } from "@/lib/data";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/constants";
import { DataTable } from "@/components/admin/data-table";
import { Badge } from "@/components/ui/badge";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Os Meus Pedidos") };
}
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const tr = await getT();
  const user = await requireUser();
  const orders = await getUserOrders(user.id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-ink-900">{tr("Os Meus Pedidos")}</h1>

      {orders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          {tr("Ainda não fez nenhuma encomenda.")}
        </p>
      ) : (
        <DataTable
          columns={[{ label: tr("Encomenda") }, { label: tr("Data") }, { label: tr("Artigos"), align: "right" }, { label: tr("Estado") }, { label: tr("Total"), align: "right" }]}
          rows={orders.map((order) => ({
            id: order.id,
            sort: [order.orderNumber, +new Date(order.createdAt), order.items.length, tr(ORDER_STATUS_LABELS[order.status]), Number(order.total)],
            cells: [
              <Link key="n" href={`/conta/pedidos/${order.orderNumber}`} className="flex min-h-9 items-center font-bold whitespace-nowrap text-brand-600 hover:underline">{order.orderNumber}</Link>,
              <span key="d" className="whitespace-nowrap">{formatDate(order.createdAt)}</span>,
              order.items.length,
              <Badge key="s" className={cn("whitespace-nowrap", ORDER_STATUS_STYLES[order.status])}>{tr(ORDER_STATUS_LABELS[order.status])}</Badge>,
              <span key="t" className="font-semibold whitespace-nowrap text-ink-900">{formatCurrency(order.total)}</span>,
            ],
          }))}
        />
      )}
    </div>
  );
}
