import { getT } from "@/lib/i18n/server";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime, cn } from "@/lib/utils";
import { PAYMENT_METHOD_LABELS, PROVINCE_LABELS, ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/constants";
import type { Order, OrderItem, Province, OrderStatus, PaymentMethod } from "@/generated/prisma/client";

type OrderWithItems = Omit<Order, "subtotal" | "shippingCost" | "discountAmount" | "total" | "province" | "status" | "paymentMethod"> & {
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  total: number;
  province: Province;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  trackingNumber?: string | null;
  carrier?: string | null;
  items: (Omit<OrderItem, "unitPrice" | "lineTotal"> & { unitPrice: number; lineTotal: number })[];
};

export async function OrderSummaryCard({ order }: { order: OrderWithItems }) {
  const tr = await getT();
  return (
    <div className="rounded-lg border border-ink-100 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
        <div>
          <p className="text-xs text-ink-400">{tr("Nº da Encomenda")}</p>
          <p className="text-lg font-bold text-ink-900">{order.orderNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-400">{tr("Data")}</p>
          <p className="text-sm font-medium text-ink-700">{formatDateTime(order.createdAt)}</p>
        </div>
        <Badge className={cn(ORDER_STATUS_STYLES[order.status])}>{tr(ORDER_STATUS_LABELS[order.status])}</Badge>
      </div>

      <ul className="divide-y divide-ink-100 py-2">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-3 text-sm">
            <div>
              <p className="font-medium text-ink-900">{item.productName}</p>
              <p className="text-xs text-ink-400">SKU: {item.productSku}{tr(" · Qtd: ")}{item.quantity}</p>
            </div>
            <span className="font-semibold text-ink-900">{formatCurrency(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <div className="space-y-1.5 border-t border-ink-100 pt-4 text-sm">
        <div className="flex justify-between text-ink-600">
          <span>{tr("Subtotal")}</span>
          <span>{formatCurrency(order.subtotal)}</span>
        </div>
        {order.discountAmount > 0 && (
          <div className="flex justify-between text-green-700">
            <span>{tr("Desconto")}{order.couponCode ? ` (${order.couponCode})` : ""}</span>
            <span>-{formatCurrency(order.discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between text-ink-600">
          <span>{tr("Envio")}</span>
          <span>{order.shippingCost === 0 ? tr("Grátis") : formatCurrency(order.shippingCost)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-ink-900">
          <span>{tr("Total")}</span>
          <span>{formatCurrency(order.total)}</span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 border-t border-ink-100 pt-5 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-bold tracking-wide text-ink-400 uppercase">{tr("Entrega")}</p>
          <p className="text-sm text-ink-700">
            {order.street}, {order.neighborhood}
            <br />
            {order.city}, {PROVINCE_LABELS[order.province]}
          </p>
        </div>
        <div>
          <p className="mb-1 text-xs font-bold tracking-wide text-ink-400 uppercase">{tr("Pagamento")}</p>
          <p className="text-sm text-ink-700">{tr(PAYMENT_METHOD_LABELS[order.paymentMethod])}</p>
        </div>
        {order.trackingNumber && (
          <div>
            <p className="mb-1 text-xs font-bold tracking-wide text-ink-400 uppercase">{tr("Rastreio")}</p>
            <p className="text-sm text-ink-700">
              {order.trackingNumber}
              {order.carrier ? ` (${order.carrier})` : ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
