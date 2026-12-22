"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { quoteMessageEmail, quoteOfferEmail, quoteOfferResponseEmail, quoteStatusEmail } from "@/lib/email-templates";
import { isOfferExpired, parseOfferItems } from "@/lib/quote";
import { storeFormImages } from "@/lib/upload-form";
import { formatDate } from "@/lib/utils";

export type ThreadFormState =
  | { ok?: boolean; message?: string; errors?: Partial<Record<string, string[]>>; values?: Record<string, string> }
  | undefined;

const MAX_MESSAGE_IMAGES = 3;
const messageSchema = z.string().trim().min(1, "Escreva a sua mensagem.").max(4000, "A mensagem é demasiado longa.");

function customerUrl(number: string) {
  return `${getSiteUrl()}/conta/cotacoes/${number}`;
}
function adminUrl(id: string) {
  return `${getSiteUrl()}/admin/cotacoes/${id}`;
}
function refresh(id: string, number: string) {
  revalidatePath(`/conta/cotacoes/${number}`);
  revalidatePath("/conta/cotacoes");
  revalidatePath(`/admin/cotacoes/${id}`);
  revalidatePath("/admin/cotacoes");
}

/** The signed-in customer's own request, or null (never someone else's). */
async function ownQuote(number: string) {
  const user = await requireUser();
  const quote = await prisma.quoteRequest.findUnique({ where: { number } });
  return quote && quote.userId === user.id ? { quote, user } : null;
}

// ---------------------------------------------------------------------------
// Customer
// ---------------------------------------------------------------------------

export async function sendCustomerMessage(number: string, _prev: ThreadFormState, formData: FormData): Promise<ThreadFormState> {
  const own = await ownQuote(number);
  if (!own) return { message: "Pedido não encontrado." };
  const { quote, user } = own;

  const body = messageSchema.safeParse(formData.get("body"));
  if (!body.success) return { errors: { body: body.error.issues.map((i) => i.message) }, values: { body: String(formData.get("body") ?? "") } };
  const stored = await storeFormImages(formData, "mensagens", MAX_MESSAGE_IMAGES);
  if ("error" in stored) return { errors: { images: [stored.error] }, values: { body: body.data } };

  await prisma.$transaction([
    prisma.quoteMessage.create({
      data: { quoteRequestId: quote.id, author: "CLIENTE", authorName: user.name, body: body.data, images: stored.urls },
    }),
    prisma.quoteRequest.update({ where: { id: quote.id }, data: { adminUnread: true, lastActivityAt: new Date() } }),
  ]);

  const settings = await getSiteSettings();
  await sendEmail({
    to: settings.email,
    replyTo: quote.email,
    subject: `Mensagem de ${user.name} sobre ${quote.number}`,
    html: quoteMessageEmail({
      toCompany: true,
      name: quote.name,
      number: quote.number,
      authorName: user.name,
      body: body.data,
      images: stored.urls,
      url: adminUrl(quote.id),
    }),
  });
  refresh(quote.id, quote.number);
  return { ok: true };
}

/** Accept or decline the current quotation (a reason is optional). */
export async function respondToOffer(
  offerId: string,
  decision: "ACEITE" | "RECUSADA",
  _prev: ThreadFormState,
  formData: FormData,
): Promise<ThreadFormState> {
  const user = await requireUser();
  const offer = await prisma.quoteOffer.findUnique({ where: { id: offerId }, include: { quoteRequest: true } });
  if (!offer || offer.quoteRequest.userId !== user.id) return { message: "Cotação não encontrada." };
  if (offer.status !== "PENDENTE") return { message: "Esta cotação já foi respondida ou substituída." };
  if (isOfferExpired(offer.validUntil)) {
    return { message: "Esta cotação expirou. Envie-nos uma mensagem para a atualizarmos." };
  }

  const note = String(formData.get("note") ?? "").trim().slice(0, 1000) || null;
  const quote = offer.quoteRequest;
  const accepted = decision === "ACEITE";
  const total = Number(offer.total);

  await prisma.$transaction([
    prisma.quoteOffer.update({ where: { id: offer.id }, data: { status: decision, responseNote: note, respondedAt: new Date() } }),
    prisma.quoteMessage.create({
      data: {
        quoteRequestId: quote.id,
        author: "CLIENTE",
        authorName: user.name,
        body: `${accepted ? "Aceitei" : "Recusei"} a cotação${offer.revision > 1 ? ` (versão ${offer.revision})` : ""}.${note ? `\n\n${note}` : ""}`,
      },
    }),
    prisma.quoteRequest.update({
      where: { id: quote.id },
      data: { status: decision, adminUnread: true, lastActivityAt: new Date() },
    }),
  ]);

  const settings = await getSiteSettings();
  await sendEmail({
    to: settings.email,
    replyTo: quote.email,
    subject: `${quote.number}: cotação ${accepted ? "aceite" : "recusada"} por ${user.name}`,
    html: quoteOfferResponseEmail({ accepted, number: quote.number, customerName: user.name, total, note, url: adminUrl(quote.id) }),
  });
  await sendEmail({
    to: quote.email,
    subject: `${quote.number}: ${accepted ? "cotação aceite" : "cotação recusada"}`,
    html: quoteStatusEmail({
      name: quote.name,
      number: quote.number,
      statusLabel: accepted ? "Aceite" : "Recusada",
      message: accepted
        ? "Obrigado. Registámos que aceitou a cotação. A nossa equipa vai contactá-lo para combinar o pagamento e a entrega."
        : "Registámos que recusou a cotação. Se quiser, envie-nos uma mensagem e procuramos outra solução.",
      url: customerUrl(quote.number),
    }),
  });
  refresh(quote.id, quote.number);
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Company (admin panel)
// ---------------------------------------------------------------------------

export async function sendAdminMessage(quoteId: string, _prev: ThreadFormState, formData: FormData): Promise<ThreadFormState> {
  await requireAdmin();
  const quote = await prisma.quoteRequest.findUnique({ where: { id: quoteId } });
  if (!quote) return { message: "Pedido não encontrado." };

  const body = messageSchema.safeParse(formData.get("body"));
  if (!body.success) return { errors: { body: body.error.issues.map((i) => i.message) }, values: { body: String(formData.get("body") ?? "") } };
  const stored = await storeFormImages(formData, "mensagens", MAX_MESSAGE_IMAGES);
  if ("error" in stored) return { errors: { images: [stored.error] }, values: { body: body.data } };

  await prisma.$transaction([
    prisma.quoteMessage.create({
      data: { quoteRequestId: quote.id, author: "EMPRESA", authorName: "Albimaq", body: body.data, images: stored.urls },
    }),
    prisma.quoteRequest.update({
      where: { id: quote.id },
      data: {
        customerUnread: true,
        adminUnread: false,
        lastActivityAt: new Date(),
        // Replying to a new request puts it under review.
        ...(quote.status === "NOVA" ? { status: "EM_ANALISE" as const } : {}),
      },
    }),
  ]);

  await sendEmail({
    to: quote.email,
    subject: `Nova mensagem sobre o seu pedido ${quote.number}`,
    html: quoteMessageEmail({
      toCompany: false,
      name: quote.name,
      number: quote.number,
      authorName: "Albimaq",
      body: body.data,
      images: stored.urls,
      url: customerUrl(quote.number),
    }),
  });
  refresh(quote.id, quote.number);
  return { ok: true };
}

const offerSchema = z.object({
  validUntil: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
    .optional()
    .or(z.literal("")),
  terms: z.string().trim().max(3000).optional().or(z.literal("")),
});

/** Sends a priced quotation; a pending previous one becomes "replaced". */
export async function sendOffer(quoteId: string, _prev: ThreadFormState, formData: FormData): Promise<ThreadFormState> {
  await requireAdmin();
  const quote = await prisma.quoteRequest.findUnique({ where: { id: quoteId } });
  if (!quote) return { message: "Pedido não encontrado." };

  const values = {
    items: String(formData.get("items") ?? "[]"),
    validUntil: String(formData.get("validUntil") ?? ""),
    terms: String(formData.get("terms") ?? ""),
  };
  const parsed = parseOfferItems(values.items);
  if ("error" in parsed) return { message: parsed.error, values };
  const meta = offerSchema.safeParse(values);
  if (!meta.success) return { errors: meta.error.flatten().fieldErrors, values };

  const validUntil = meta.data.validUntil ? new Date(`${meta.data.validUntil}T23:59:59`) : null;
  const last = await prisma.quoteOffer.findFirst({ where: { quoteRequestId: quote.id }, orderBy: { revision: "desc" } });
  const revision = (last?.revision ?? 0) + 1;

  await prisma.$transaction([
    prisma.quoteOffer.updateMany({ where: { quoteRequestId: quote.id, status: "PENDENTE" }, data: { status: "SUBSTITUIDA" } }),
    prisma.quoteOffer.create({
      data: {
        quoteRequestId: quote.id,
        revision,
        items: parsed.items,
        total: parsed.total,
        validUntil,
        terms: meta.data.terms || null,
      },
    }),
    prisma.quoteRequest.update({
      where: { id: quote.id },
      data: { status: "RESPONDIDA", customerUnread: true, adminUnread: false, lastActivityAt: new Date() },
    }),
  ]);

  await sendEmail({
    to: quote.email,
    subject: revision > 1 ? `Cotação ${quote.number} atualizada` : `A sua cotação ${quote.number} está pronta`,
    html: quoteOfferEmail({
      name: quote.name,
      number: quote.number,
      revision,
      items: parsed.items,
      total: parsed.total,
      validUntil: validUntil ? formatDate(validUntil) : null,
      terms: meta.data.terms || null,
      url: customerUrl(quote.number),
    }),
  });
  refresh(quote.id, quote.number);
  return { ok: true, message: revision > 1 ? "Cotação atualizada e enviada ao cliente." : "Cotação enviada ao cliente." };
}
