"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { adminOrderUpdateSchema } from "@/lib/validation";
import type { AuthFormState } from "@/actions/auth";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { orderStatusEmail, shouldNotifyOrderStatus } from "@/lib/email-templates";

export async function updateOrderStatus(id: string, _prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  await requireAdmin();

  const validated = adminOrderUpdateSchema.safeParse({
    status: formData.get("status"),
    paymentStatus: formData.get("paymentStatus"),
    trackingNumber: formData.get("trackingNumber") || "",
    carrier: formData.get("carrier") || "",
  });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const current = await prisma.order.findUnique({
    where: { id },
    select: {
      status: true,
      couponCode: true,
      orderNumber: true,
      customerName: true,
      customerEmail: true,
      userId: true,
      items: { select: { productId: true, quantity: true } },
    },
  });
  if (!current) {
    return { message: "Encomenda não encontrada." };
  }

  const enteringCancelled = current.status !== "CANCELADA" && validated.data.status === "CANCELADA";
  const leavingCancelled = current.status === "CANCELADA" && validated.data.status !== "CANCELADA";

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id },
      data: {
        status: validated.data.status,
        paymentStatus: validated.data.paymentStatus,
        trackingNumber: validated.data.trackingNumber || null,
        carrier: validated.data.carrier || null,
      },
    });

    if (enteringCancelled || leavingCancelled) {
      // Cancelling releases reserved stock (and the coupon's usage count)
      // back to inventory; reversing a cancellation reserves both again
      // (skipping items whose product was since deleted).
      const delta = enteringCancelled ? 1 : -1;
      for (const item of current.items) {
        if (!item.productId) continue;
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { increment: item.quantity * delta } },
        });
      }

      if (current.couponCode) {
        // updateMany (not update) so a coupon deleted after the order was
        // placed doesn't turn a status change into a crash.
        await tx.coupon.updateMany({
          where: { code: current.couponCode },
          data: { usedCount: { increment: -1 * delta } },
        });
      }
    }
  });

  revalidatePath("/admin/encomendas");
  revalidatePath(`/admin/encomendas/${id}`);
  revalidatePath("/admin/produtos");

  const values = {
    status: validated.data.status,
    paymentStatus: validated.data.paymentStatus,
    trackingNumber: validated.data.trackingNumber ?? "",
    carrier: validated.data.carrier ?? "",
  };

  // Tell the customer when the order moves to a new status. Sending never
  // undoes the update: sendEmail logs failures instead of throwing.
  const newStatus = validated.data.status;
  if (newStatus !== current.status && shouldNotifyOrderStatus(newStatus)) {
    const { subject, html } = orderStatusEmail({
      orderNumber: current.orderNumber,
      customerName: current.customerName,
      status: newStatus,
      trackingNumber: validated.data.trackingNumber,
      carrier: validated.data.carrier,
      ordersUrl: current.userId ? `${getSiteUrl()}/conta/pedidos` : null,
    });
    const { skipped } = await sendEmail({ to: current.customerEmail, subject, html });
    return {
      values,
      message: skipped
        ? "Encomenda atualizada. O email ao cliente não foi enviado (envio de email não configurado ou falhou)."
        : `Encomenda atualizada. O cliente foi avisado por email (${current.customerEmail}).`,
    };
  }

  return { values, message: "Encomenda atualizada com sucesso." };
}
