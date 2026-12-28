import "server-only";
import { prisma } from "@/lib/db";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { newOrderAdminEmail } from "@/lib/email-templates";
import { formatCurrency } from "@/lib/utils";

/** Tells the company inbox that an order arrived; "Reply" goes to the customer. */
export async function notifyCompanyOfOrder(orderNumber: string) {
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } });
  if (!order) return;
  await sendEmail({
    to: (await getSiteSettings()).email,
    replyTo: order.customerEmail,
    subject: `Nova encomenda ${orderNumber}`,
    html: newOrderAdminEmail({
      orderNumber,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      payment: PAYMENT_METHOD_LABELS[order.paymentMethod],
      total: formatCurrency(Number(order.total)),
      items: order.items.map((i) => ({ name: i.productName, quantity: i.quantity })),
      adminUrl: `${getSiteUrl()}/admin/encomendas/${order.id}`,
    }),
  });
}
