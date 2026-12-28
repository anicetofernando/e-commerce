import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminOrderById } from "@/lib/admin-data";
import { formatCurrency, formatDateTime, cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_STYLES, PROVINCE_LABELS } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DataTable } from "@/components/admin/data-table";
import { updateOrderStatus } from "@/actions/admin-orders";
import { OrderStatusForm } from "@/components/admin/order-status-form";

export const metadata: Metadata = { title: "Detalhe da Encomenda — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getAdminOrderById(id);
  if (!order) notFound();

  return (
    <div>
      <AdminPageHeader
        title={order.orderNumber}
        description={`Criada em ${formatDateTime(order.createdAt)}`}
        action={
          <div className="flex gap-2">
            <span className={cn("rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset", ORDER_STATUS_STYLES[order.status])}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
            <span className={cn("rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset", PAYMENT_STATUS_STYLES[order.paymentStatus])}>
              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
            </span>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold text-ink-900 uppercase">Artigos</h2>
            <DataTable
        nested
        columns={[{ label: "Produto" }, { label: "SKU" }, { label: "Qtd.", align: "right" }, { label: "Preço Unit.", align: "right" }, { label: "Total", align: "right" }]}
        empty="Sem artigos."
        rows={order.items.map((item) => ({
          id: item.id,
          sort: [item.productName, item.productSku, item.quantity, item.unitPrice, item.lineTotal],
          cells: [
            item.productId ? <Link key="n" href={`/admin/produtos/${item.productId}`} className="block min-w-40 text-brand-600 hover:text-brand-700">{item.productName}</Link> : item.productName,
            <span key="k" className="whitespace-nowrap">{item.productSku}</span>,
            item.quantity,
            <span key="p" className="whitespace-nowrap">{formatCurrency(item.unitPrice)}</span>,
            <span key="t" className="font-semibold whitespace-nowrap text-ink-900">{formatCurrency(item.lineTotal)}</span>,
          ],
        }))}
      />

            <div className="mt-4 space-y-1.5 border-t border-ink-100 pt-4 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Desconto{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                  <span>-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-600">
                <span>Envio</span>
                <span>{formatCurrency(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-ink-900">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold text-ink-900 uppercase">Entrega</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Morada</dt>
                <dd className="text-right text-ink-900">
                  {order.street}, {order.neighborhood}, {order.city}, {PROVINCE_LABELS[order.province]}
                </dd>
              </div>
              {order.reference && (
                <div className="flex justify-between">
                  <dt className="text-ink-500">Referência</dt>
                  <dd className="text-ink-900">{order.reference}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-500">Método de Pagamento</dt>
                <dd className="text-ink-900">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd>
              </div>
              {order.notes && (
                <div className="flex justify-between">
                  <dt className="text-ink-500">Notas</dt>
                  <dd className="text-right text-ink-900">{order.notes}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold text-ink-900 uppercase">Cliente</h2>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-ink-400">Nome</dt>
                <dd className="text-ink-900">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-ink-400">Email</dt>
                <dd className="text-ink-900">{order.customerEmail}</dd>
              </div>
              <div>
                <dt className="text-ink-400">Telefone</dt>
                <dd className="text-ink-900">{order.customerPhone}</dd>
              </div>
              {order.user && (
                <div>
                  <Link href={`/admin/conversas/${order.user.id}?assunto=encomenda-${order.orderNumber}`} className="mb-2 block font-semibold text-brand-600 hover:text-brand-700">
                    Escrever sobre esta encomenda
                  </Link>
                  <Link href={`/admin/clientes/${order.user.id}`} className="font-semibold text-brand-600 hover:text-brand-700">
                    Ver perfil do cliente →
                  </Link>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold text-ink-900 uppercase">Atualizar Estado</h2>
            <OrderStatusForm
              save={updateOrderStatus.bind(null, order.id)}
              status={order.status}
              paymentStatus={order.paymentStatus}
              trackingNumber={order.trackingNumber}
              carrier={order.carrier}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
