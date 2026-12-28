import type { OrderStatus } from "@/generated/prisma/client";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { contactToken } from "@/lib/email-contact";

/** Escapes text typed by people (names, tracking numbers) before it goes into email HTML. */
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const BRAND = "#e04a00";
const BRAND_LIGHT = "#fff4ed";
const INK = "#101826";
const MUTED = "#4d5f82";
const FONT = "Arial, Helvetica, sans-serif";

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://loja.albimaq.co.mz").replace(/\/$/, "");
}

/** Orange call-to-action button (table-based so it renders in Outlook too). */
function button(href: string, label: string) {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0;">
      <tr><td style="border-radius: 6px; background: ${BRAND};">
        <a href="${href}" style="display: inline-block; padding: 14px 28px; font-family: ${FONT}; font-size: 15px; font-weight: bold; color: #ffffff; text-decoration: none; border-radius: 6px;">${label}</a>
      </td></tr>
    </table>`;
}

/** Light orange panel for key details (order number, status, code). */
function panel(innerHtml: string) {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 24px 0; background: ${BRAND_LIGHT}; border-left: 4px solid ${BRAND}; border-radius: 6px;">
      <tr><td style="padding: 18px 22px; font-family: ${FONT}; font-size: 15px; line-height: 1.6; color: ${INK};">${innerHtml}</td></tr>
    </table>`;
}

/**
 * Branded email shell: logo header, orange accent, white content card and a
 * dark footer with the company's contacts. Inline styles and tables only, as
 * email clients (Gmail, Outlook) ignore stylesheets.
 */
function layout(title: string, bodyHtml: string, preheader = "") {
  const site = siteUrl();
  const phone = (key: "phonePrimary" | "phoneSecondary") =>
    `<a href="tel:${contactToken(key, "tel")}" style="color: #ffffff; text-decoration: none;">${contactToken(key)}</a>`;
  return `<!DOCTYPE html>
<html lang="pt">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${title}</title></head>
<body style="margin: 0; padding: 0; background: #f2f4f7;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #f2f4f7;">
    <tr><td align="center" style="padding: 28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 3px rgba(16,24,38,0.08);">
        <tr><td align="center" style="padding: 26px 32px 22px;">
          <a href="${site}" style="text-decoration: none;"><img src="${site}/images/logo/logos.png" width="180" alt="Albimaq, Lda." style="display: block; width: 180px; max-width: 60%; height: auto; border: 0;" /></a>
        </td></tr>
        <tr><td style="height: 4px; background: ${BRAND}; line-height: 4px; font-size: 0;">&nbsp;</td></tr>
        <tr><td style="padding: 34px 36px 30px; font-family: ${FONT}; font-size: 15px; line-height: 1.65; color: ${INK};">
          <h1 style="margin: 0 0 18px; font-family: ${FONT}; font-size: 22px; line-height: 1.3; color: ${INK};">${title}</h1>
          ${bodyHtml}
          <p style="margin: 28px 0 0; color: ${MUTED};">Com os melhores cumprimentos,<br /><strong style="color: ${INK};">Equipa Albimaq</strong></p>
        </td></tr>
        <tr><td style="background: ${INK}; padding: 26px 36px; font-family: ${FONT}; font-size: 13px; line-height: 1.7; color: #c9d1de;">
          <p style="margin: 0 0 10px; font-size: 14px; font-weight: bold; color: #ffffff;">${contactToken("companyName")}</p>
          <p style="margin: 0;">Telefone: ${phone("phonePrimary")} · ${phone("phoneSecondary")}</p>
          <p style="margin: 0;">WhatsApp: <a href="https://wa.me/${contactToken("whatsapp", "digits")}" style="color: #ffffff; text-decoration: none;">${contactToken("whatsapp")}</a></p>
          <p style="margin: 0;">Email: <a href="mailto:${contactToken("email")}" style="color: #ffffff; text-decoration: none;">${contactToken("email")}</a></p>
          <p style="margin: 0;">${contactToken("address")}</p>
          <p style="margin: 0 0 14px;">${contactToken("hours")}</p>
          <p style="margin: 0;"><a href="${site}" style="color: #ff8a4c; font-weight: bold; text-decoration: none;">${site.replace(/^https?:\/\//, "")}</a></p>
        </td></tr>
      </table>
      <p style="margin: 18px 0 0; font-family: ${FONT}; font-size: 11px; color: #8a96ab;">Recebeu este email porque tem uma conta ou encomenda na loja Albimaq.</p>
    </td></tr>
  </table>
</body>
</html>`;
}

export function emailVerificationCodeEmail(code: string, quoteNumber?: string) {
  const intro = quoteNumber
    ? `Recebemos o seu pedido de cotação <strong>${escapeHtml(quoteNumber)}</strong>. Para o confirmar e aceder à sua área de cliente, introduza este código no site:`
    : `Obrigado por criar uma conta na ${contactToken("companyName")}. Para confirmar o seu email, introduza este código no site:`;
  return layout(
    quoteNumber ? "Confirme o seu pedido" : "Confirme o seu email",
    `
      <p style="margin: 0 0 14px;">${intro}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 26px 0;">
        <tr><td align="center" style="padding: 22px; background: ${BRAND_LIGHT}; border: 2px dashed ${BRAND}; border-radius: 8px; font-family: 'Courier New', monospace; font-size: 36px; font-weight: bold; letter-spacing: 10px; color: ${BRAND};">${code}</td></tr>
      </table>
      <p style="margin: 0 0 14px;">O código é válido durante <strong>15 minutos</strong>.</p>
      <p style="margin: 0; color: ${MUTED};">${quoteNumber ? "Se não fez este pedido" : "Se não criou esta conta"}, pode ignorar este email.</p>
    `,
    `O seu código de confirmação é ${code}`,
  );
}

export function passwordResetEmail(resetUrl: string) {
  return layout(
    "Recuperação de palavra-passe",
    `
      <p style="margin: 0;">Recebemos um pedido para repor a palavra-passe da sua conta. Clique no botão abaixo para escolher uma nova:</p>
      ${button(resetUrl, "Repor palavra-passe")}
      <p style="margin: 0 0 14px;">Por segurança, o link expira em <strong>1 hora</strong>.</p>
      <p style="margin: 0; color: ${MUTED};">Se não fez este pedido, pode ignorar este email: a sua palavra-passe continua igual.</p>
    `,
    "Escolha uma nova palavra-passe para a sua conta Albimaq",
  );
}

export function adminInviteEmail(name: string, url: string) {
  return layout(
    "Acesso ao painel da Albimaq",
    `
      <p style="margin: 0 0 14px;">Olá ${escapeHtml(name)},</p>
      <p style="margin: 0;">Foi-lhe dado acesso ao painel de administração do site da Albimaq. Clique no botão para escolher a sua palavra-passe:</p>
      ${button(url, "Escolher palavra-passe")}
      <p style="margin: 0 0 14px;">Por segurança, o link expira em <strong>1 hora</strong>. Se já tiver expirado, peça outro em «Esqueceu-se da palavra-passe?», na página de entrada.</p>
      <p style="margin: 0; color: ${MUTED};">Se não esperava este email, pode ignorá-lo.</p>
    `,
    "Escolha a sua palavra-passe para entrar no painel",
  );
}

export function orderConfirmationEmail(params: {
  orderNumber: string;
  customerName: string;
  total: string;
  ordersUrl?: string | null;
}) {
  return layout(
    "Recebemos a sua encomenda",
    `
      <p style="margin: 0 0 14px;">Olá ${escapeHtml(params.customerName)},</p>
      <p style="margin: 0;">Obrigado pela sua encomenda! Já a recebemos e a nossa equipa vai tratar dela.</p>
      ${panel(`Encomenda: <strong>${params.orderNumber}</strong><br />Total: <strong>${params.total}</strong>`)}
      <p style="margin: 0;">Vamos contactá-lo em breve para confirmar o pagamento e a entrega. Também o avisamos por email sempre que o estado da encomenda mudar.</p>
      ${params.ordersUrl ? button(params.ordersUrl, "Acompanhar encomenda") : ""}
    `,
    `Encomenda ${params.orderNumber} recebida`,
  );
}

export function contactReceivedEmail(name: string) {
  return layout(
    "Recebemos a sua mensagem",
    `
      <p style="margin: 0 0 14px;">Olá ${escapeHtml(name)},</p>
      <p style="margin: 0 0 14px;">Obrigado por nos contactar. Recebemos a sua mensagem e a nossa equipa vai responder o mais breve possível, normalmente no mesmo dia útil.</p>
      <p style="margin: 0;">Se o assunto for urgente, ligue-nos ou envie mensagem por WhatsApp para <strong>${contactToken("whatsapp")}</strong>.</p>
    `,
    "A nossa equipa vai responder em breve",
  );
}

/** To the company inbox whenever someone writes through the contact form. */
export function newContactAdminEmail(p: { name: string; email: string; phone: string; subject: string; message: string }, adminUrl: string) {
  return layout(
    "Nova mensagem do site",
    `
      <p style="margin: 0;">Chegou uma mensagem pelo formulário de contacto.</p>
      ${panel(
        `<strong>${escapeHtml(p.name)}</strong><br />${escapeHtml(p.email)}${p.phone ? `<br />${escapeHtml(p.phone)}` : ""}<br /><br /><strong>${escapeHtml(p.subject)}</strong><br />${escapeHtml(p.message).replace(/\n/g, "<br />")}`,
      )}
      <p style="margin: 0;">Pode responder diretamente a este email: a resposta vai para o cliente.</p>
      ${button(adminUrl, "Abrir no painel")}
    `,
    escapeHtml(`${p.name}: ${p.subject}`),
  );
}

/** To the company inbox whenever an order arrives. */
export function newOrderAdminEmail(p: {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  payment: string;
  total: string;
  items: { name: string; quantity: number }[];
  adminUrl: string;
}) {
  return layout(
    "Nova encomenda",
    `
      <p style="margin: 0;">Chegou uma nova encomenda pelo site.</p>
      ${panel(
        `Encomenda: <strong>${p.orderNumber}</strong><br />Total: <strong>${p.total}</strong><br />Pagamento: ${escapeHtml(p.payment)}<br /><br /><strong>${escapeHtml(p.customerName)}</strong><br />${escapeHtml(p.customerPhone)}<br />${escapeHtml(p.customerEmail)}<br /><br />${p.items.map((i) => `${i.quantity} × ${escapeHtml(i.name)}`).join("<br />")}`,
      )}
      ${button(p.adminUrl, "Abrir no painel")}
    `,
    escapeHtml(`${p.orderNumber} · ${p.customerName}`),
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
      ? `<br />Número de seguimento: <strong>${escapeHtml(params.trackingNumber)}</strong>${
          params.carrier ? ` (${escapeHtml(params.carrier)})` : ""
        }`
      : "";
  const link = params.ordersUrl ? button(params.ordersUrl, "Ver as minhas encomendas") : "";
  const message = ORDER_STATUS_MESSAGES[params.status] ?? `O estado da sua encomenda mudou para ${label}.`;

  return {
    subject: `Encomenda ${params.orderNumber}: ${label}`,
    html: layout(
      `Encomenda ${label.toLowerCase()}`,
      `
      <p style="margin: 0 0 14px;">Olá ${escapeHtml(params.customerName)},</p>
      <p style="margin: 0;">${message}</p>
      ${panel(`Encomenda: <strong>${params.orderNumber}</strong><br />Estado: <strong style="color: ${BRAND};">${label}</strong>${tracking}`)}
      ${link}
      <p style="margin: 0;">Para qualquer questão, responda a este email ou ligue ${contactToken("phonePrimary")}.</p>
    `,
      `Encomenda ${params.orderNumber}: ${label}`,
    ),
  };
}

type QuoteSummary = {
  number: string;
  typeLabel: string;
  name: string;
  email: string;
  phone: string;
  company?: string | null;
  productName?: string | null;
  description?: string | null;
  details: { label: string; value: string }[];
  images: string[];
};

function quoteSummaryPanel(q: QuoteSummary, includeContact: boolean) {
  const rows: string[] = [
    `Pedido: <strong>${escapeHtml(q.number)}</strong>`,
    `Tipo: <strong>${escapeHtml(q.typeLabel)}</strong>`,
  ];
  if (q.productName) rows.push(`Produto: <strong>${escapeHtml(q.productName)}</strong>`);
  for (const d of q.details) rows.push(`${escapeHtml(d.label)}: <strong>${escapeHtml(d.value)}</strong>`);
  if (includeContact) {
    rows.push(`Cliente: <strong>${escapeHtml(q.name)}</strong>${q.company ? ` (${escapeHtml(q.company)})` : ""}`);
    rows.push(`Email: <a href="mailto:${escapeHtml(q.email)}" style="color: ${BRAND};">${escapeHtml(q.email)}</a>`);
    rows.push(`Telefone: <strong>${escapeHtml(q.phone)}</strong>`);
  }
  const description = q.description
    ? `<p style="margin: 0 0 14px;"><strong>Descrição:</strong><br />${escapeHtml(q.description).replace(/\n/g, "<br />")}</p>`
    : "";
  const photos = q.images.length
    ? `<p style="margin: 0 0 14px;"><strong>Fotos (${q.images.length}):</strong> ${q.images
        .map((url, i) => `<a href="${escapeHtml(url)}" style="color: ${BRAND};">foto ${i + 1}</a>`)
        .join(" · ")}</p>`
    : "";
  return panel(rows.join("<br />")) + description + photos;
}

/** To a signed-in customer right after sending a quote request. */
export function quoteReceivedEmail(q: QuoteSummary, accountUrl: string) {
  return layout(
    "Recebemos o seu pedido de cotação",
    `
      <p style="margin: 0 0 14px;">Olá ${escapeHtml(q.name)},</p>
      <p style="margin: 0;">Obrigado pelo seu pedido. A nossa equipa vai analisá-lo e enviar-lhe a cotação o mais breve possível.</p>
      ${quoteSummaryPanel(q, false)}
      ${button(accountUrl, "Ver os meus pedidos")}
    `,
    `Pedido de cotação ${q.number} recebido`,
  );
}

/** To the company inbox whenever a quote request arrives. */
export function newQuoteAdminEmail(q: QuoteSummary, adminUrl: string) {
  return layout(
    `Novo pedido de cotação: ${escapeHtml(q.typeLabel)}`,
    `
      <p style="margin: 0;">Chegou um novo pedido de cotação pelo site.</p>
      ${quoteSummaryPanel(q, true)}
      ${button(adminUrl, "Abrir no painel")}
    `,
    `${q.number} · ${q.name}`,
  );
}

function formatMzn(value: number) {
  return `${new Intl.NumberFormat("pt-MZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} MTn`;
}

function paragraphs(text: string) {
  return escapeHtml(text).replace(/\n/g, "<br />");
}

/** Table of quotation lines, shown in the customer's email. */
function offerTable(items: { description: string; quantity: number; unitPrice: number }[], total: number) {
  const cell = `padding: 10px 8px; border-bottom: 1px solid #e6e9ef; font-family: ${FONT}; font-size: 14px; color: ${INK};`;
  const head = `padding: 8px; border-bottom: 2px solid ${INK}; font-family: ${FONT}; font-size: 12px; color: ${MUTED}; text-transform: uppercase;`;
  const rows = items
    .map(
      (i) => `<tr>
        <td style="${cell}">${escapeHtml(i.description)}</td>
        <td style="${cell} text-align: center;">${i.quantity}</td>
        <td style="${cell} text-align: right; white-space: nowrap;">${formatMzn(i.unitPrice)}</td>
        <td style="${cell} text-align: right; white-space: nowrap;">${formatMzn(i.quantity * i.unitPrice)}</td>
      </tr>`,
    )
    .join("");
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 20px 0;">
      <tr><th align="left" style="${head}">Descrição</th><th style="${head}">Qtd.</th><th align="right" style="${head}">Preço</th><th align="right" style="${head}">Subtotal</th></tr>
      ${rows}
      <tr><td colspan="3" align="right" style="padding: 14px 8px; font-family: ${FONT}; font-size: 15px; font-weight: bold; color: ${INK};">Total</td>
          <td align="right" style="padding: 14px 8px; font-family: ${FONT}; font-size: 17px; font-weight: bold; color: ${BRAND}; white-space: nowrap;">${formatMzn(total)}</td></tr>
    </table>`;
}

/** To the customer: the company sent (or revised) a priced quotation. */
export function quoteOfferEmail(p: {
  name: string;
  number: string;
  revision: number;
  items: { description: string; quantity: number; unitPrice: number }[];
  total: number;
  validUntil: string | null;
  terms: string | null;
  url: string;
}) {
  const title = p.revision > 1 ? "A sua cotação foi atualizada" : "A sua cotação está pronta";
  return layout(
    title,
    `
      <p style="margin: 0 0 14px;">Olá ${escapeHtml(p.name)},</p>
      <p style="margin: 0;">Preparámos a cotação para o seu pedido <strong>${escapeHtml(p.number)}</strong>${p.revision > 1 ? ` (versão ${p.revision}, substitui a anterior)` : ""}.</p>
      ${offerTable(p.items, p.total)}
      ${p.validUntil ? `<p style="margin: 0 0 10px;">Válida até <strong>${escapeHtml(p.validUntil)}</strong>.</p>` : ""}
      ${p.terms ? `<p style="margin: 0 0 10px; color: ${MUTED};">${paragraphs(p.terms)}</p>` : ""}
      <p style="margin: 14px 0 0;">Na sua área de cliente pode aceitar ou recusar a cotação, descarregá-la em PDF e falar connosco.</p>
      ${button(p.url, "Ver e responder")}
    `,
    `Cotação ${p.number}: ${formatMzn(p.total)}`,
  );
}

/** A new message in a quote's conversation, to the customer or to the company. */
export function quoteMessageEmail(p: {
  toCompany: boolean;
  name: string;
  number: string;
  authorName: string;
  body: string;
  images: string[];
  url: string;
}) {
  const photos = p.images.length
    ? `<p style="margin: 0 0 14px;">${p.images.map((u, i) => `<a href="${escapeHtml(u)}" style="color: ${BRAND};">foto ${i + 1}</a>`).join(" · ")}</p>`
    : "";
  return layout(
    p.toCompany ? `Nova mensagem do cliente: ${escapeHtml(p.number)}` : "Tem uma nova mensagem da Albimaq",
    `
      ${p.toCompany ? "" : `<p style="margin: 0 0 14px;">Olá ${escapeHtml(p.name)},</p>`}
      <p style="margin: 0;">${p.toCompany ? `<strong>${escapeHtml(p.authorName)}</strong> escreveu sobre o pedido` : "Respondemos ao seu pedido"} <strong>${escapeHtml(p.number)}</strong>:</p>
      ${panel(paragraphs(p.body))}
      ${photos}
      ${button(p.url, p.toCompany ? "Responder no painel" : "Ver e responder")}
    `,
    p.body.slice(0, 90),
  );
}

/** To the customer when the company changes the request's status. */
export function quoteStatusEmail(p: { name: string; number: string; statusLabel: string; message: string; url: string }) {
  return layout(
    `Pedido ${escapeHtml(p.number)}: ${escapeHtml(p.statusLabel)}`,
    `
      <p style="margin: 0 0 14px;">Olá ${escapeHtml(p.name)},</p>
      <p style="margin: 0;">${p.message}</p>
      ${panel(`Pedido: <strong>${escapeHtml(p.number)}</strong><br />Estado: <strong style="color: ${BRAND};">${escapeHtml(p.statusLabel)}</strong>`)}
      ${button(p.url, "Ver o pedido")}
    `,
    `${p.number}: ${p.statusLabel}`,
  );
}

/** To the company when the customer accepts or declines a quotation. */
export function quoteOfferResponseEmail(p: {
  accepted: boolean;
  number: string;
  customerName: string;
  total: number;
  note: string | null;
  url: string;
}) {
  return layout(
    p.accepted ? `Cotação aceite: ${escapeHtml(p.number)}` : `Cotação recusada: ${escapeHtml(p.number)}`,
    `
      <p style="margin: 0;"><strong>${escapeHtml(p.customerName)}</strong> ${p.accepted ? "aceitou" : "recusou"} a cotação de <strong>${formatMzn(p.total)}</strong>.</p>
      ${p.note ? panel(paragraphs(p.note)) : ""}
      ${p.accepted ? `<p style="margin: 14px 0 0;">Contacte o cliente para combinar pagamento e entrega.</p>` : ""}
      ${button(p.url, "Abrir no painel")}
    `,
    `${p.number}: ${p.accepted ? "aceite" : "recusada"}`,
  );
}

/** Message in the customer area, outside any quote request. */
export function chatMessageEmail(p: { toCompany: boolean; name: string; topic: string; body: string; url: string }) {
  return layout(
    p.toCompany ? "Nova mensagem de um cliente" : "Tem uma nova mensagem da Albimaq",
    `
      <p style="margin: 0;">${p.toCompany ? `<strong>${escapeHtml(p.name)}</strong> escreveu sobre <strong>${escapeHtml(p.topic)}</strong>:` : `Olá ${escapeHtml(p.name)}, escrevemos-lhe sobre <strong>${escapeHtml(p.topic)}</strong>:`}</p>
      ${panel(paragraphs(p.body))}
      ${button(p.url, p.toCompany ? "Responder no painel" : "Ver e responder")}
    `,
    escapeHtml(p.body.slice(0, 90)),
  );
}

/** Newsletter written in the admin, with the link to stop receiving it. */
export function newsletterEmail(p: { subject: string; body: string; unsubscribeUrl: string }) {
  return layout(
    escapeHtml(p.subject),
    `
      <p style="margin: 0;">${paragraphs(p.body)}</p>
      ${button(siteUrl(), "Visitar o site")}
      <p style="margin: 0; font-size: 12px; color: ${MUTED};">Recebe este email porque subscreveu a newsletter da Albimaq. <a href="${p.unsubscribeUrl}" style="color: ${MUTED};">Deixar de receber</a></p>
    `,
    escapeHtml(p.body.slice(0, 90)),
  );
}
