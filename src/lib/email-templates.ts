import type { OrderStatus } from "@/generated/prisma/client";
import { CONTACT_INFO, ORDER_STATUS_LABELS } from "@/lib/constants";

/** Escapes text typed by people (names, tracking numbers) before it goes into email HTML. */
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title: string, bodyHtml: string) {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
      <h1 style="font-size: 20px; margin-bottom: 4px;">${CONTACT_INFO.companyName}</h1>
      <h2 style="font-size: 16px; color: #444; margin-top: 0;">${title}</h2>
      ${bodyHtml}
      <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e5e5;" />
      <p style="font-size: 12px; color: #888;">${CONTACT_INFO.companyName} · ${CONTACT_INFO.address}</p>
    </div>
  `;
}

export function emailVerificationCodeEmail(code: string) {
  return layout(
    "Confirme o seu Email",
    `
      <p>Obrigado por criar uma conta na ${CONTACT_INFO.companyName}. Para confirmar o seu email, introduza este código no site:</p>
      <p style="margin: 24px 0; font-size: 32px; font-weight: bold; letter-spacing: 8px; font-family: monospace;">${code}</p>
      <p>O código é válido durante 15 minutos.</p>
      <p>Se não criou esta conta, pode ignorar este email.</p>
    `,
  );
}

export function passwordResetEmail(resetUrl: string) {
  return layout(
    "Recuperação de Palavra-passe",
    `
      <p>Recebemos um pedido para repor a sua palavra-passe. Clique no botão abaixo para escolher uma nova (o link expira em 1 hora):</p>
      <p style="margin: 24px 0;">
        <a href="${resetUrl}" style="background:#dc2626;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold;">Repor Palavra-passe</a>
      </p>
      <p>Se não fez este pedido, pode ignorar este email.</p>
    `,
  );
}

export function orderConfirmationEmail(params: { orderNumber: string; customerName: string; total: string }) {
  return layout(
    "Encomenda Recebida",
    `
      <p>Olá ${escapeHtml(params.customerName)},</p>
      <p>Obrigado pela sua encomenda! Recebemos o pedido <strong>${params.orderNumber}</strong> no valor de <strong>${params.total}</strong>.</p>
      <p>A nossa equipa irá contactá-lo em breve para confirmar o pagamento e a entrega.</p>
    `,
  );
}

export function contactReceivedEmail(name: string) {
  return layout(
    "Mensagem Recebida",
    `
      <p>Olá ${escapeHtml(name)},</p>
      <p>Recebemos a sua mensagem e a nossa equipa entrará em contacto em breve.</p>
    `,
  );
}

const ORDER_STATUS_MESSAGES: Partial<Record<OrderStatus, string>> = {
  CONFIRMADA: "A sua encomenda foi confirmada e vai ser preparada em breve.",
  EM_PROCESSAMENTO: "Estamos a preparar a sua encomenda.",
  ENVIADA: "A sua encomenda foi enviada e está a caminho.",
  ENTREGUE: "A sua encomenda foi entregue. Obrigado por comprar na Albimaq!",
  CANCELADA: "A sua encomenda foi cancelada. Se tiver dúvidas, contacte-nos.",
};

/** Statuses the customer is emailed about when an admin moves an order into them. */
export function shouldNotifyOrderStatus(status: OrderStatus) {
  return status in ORDER_STATUS_MESSAGES;
}

export function orderStatusEmail(params: {
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
  trackingNumber?: string | null;
  carrier?: string | null;
  ordersUrl?: string | null;
}) {
  const label = ORDER_STATUS_LABELS[params.status];
  const tracking =
    params.status === "ENVIADA" && params.trackingNumber
      ? `<p>Número de seguimento: <strong>${escapeHtml(params.trackingNumber)}</strong>${
          params.carrier ? ` (${escapeHtml(params.carrier)})` : ""
        }</p>`
      : "";
  const link = params.ordersUrl
    ? `<p style="margin: 24px 0;"><a href="${params.ordersUrl}" style="background:#dc2626;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold;">Ver as minhas encomendas</a></p>`
    : "";

  return {
    subject: `Encomenda ${params.orderNumber}: ${label}`,
    html: layout(
      `Encomenda ${label}`,
      `
      <p>Olá ${escapeHtml(params.customerName)},</p>
      <p>${ORDER_STATUS_MESSAGES[params.status] ?? `O estado da sua encomenda mudou para ${label}.`}</p>
      <p>Encomenda: <strong>${params.orderNumber}</strong> · Estado: <strong>${label}</strong></p>
      ${tracking}
      ${link}
      <p>Para qualquer questão, responda a este email ou ligue ${CONTACT_INFO.phonePrimary}.</p>
    `,
    ),
  };
}
