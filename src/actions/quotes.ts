"use server";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PROVINCE_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { needsPassword } from "@/lib/google-account";
import { createSession } from "@/lib/session";
import { getSiteSettings } from "@/lib/data";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { newQuoteAdminEmail, quoteReceivedEmail, quoteStatusEmail } from "@/lib/email-templates";
import type { QuoteStatus } from "@/generated/prisma/enums";
import { confirmCode, issueVerificationCode, resendCode } from "@/lib/account-codes";
import { clearPendingAccount, getPendingAccount, setPendingAccount } from "@/lib/pending-account";
import { MAX_UPLOAD_BYTES, detectImageExtension, saveImages, uploadsAvailable } from "@/lib/uploads";
import {
  MAX_QUOTE_IMAGES,
  QUOTE_FIELDS,
  QUOTE_STATUS_CUSTOMER_LABELS,
  QUOTE_TYPE_LABELS,
  describeQuoteDetails,
  generateQuoteNumber,
  sanitizeQuoteDetails,
} from "@/lib/quote";
import { adminQuoteUpdateSchema, quoteRequestSchema, resetPasswordSchema } from "@/lib/validation";
import type { AuthFormState } from "@/actions/auth";

export async function submitQuote(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }

  // Bots fill every field, people never see this one.
  if (String(formData.get("website") ?? "")) return { message: "Pedido enviado." };

  const validated = quoteRequestSchema.safeParse({
    type: formData.get("type"),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company") || "",
    taxId: formData.get("taxId") || "",
    province: formData.get("province") || undefined,
    city: formData.get("city") || "",
    address: formData.get("address") || "",
    description: formData.get("description") || "",
    productSlug: formData.get("productSlug") || "",
  });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors, values, message: "Verifique os campos assinalados." };
  }
  const data = validated.data;

  const rawDetails: Record<string, string> = {};
  for (const field of QUOTE_FIELDS[data.type]) rawDetails[field.name] = String(formData.get(`d_${field.name}`) ?? "");
  const details = sanitizeQuoteDetails(data.type, rawDetails);

  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_QUOTE_IMAGES) {
    return { errors: { images: [`Pode enviar no máximo ${MAX_QUOTE_IMAGES} fotos.`] }, values };
  }
  const images: { bytes: Buffer; ext: string }[] = [];
  for (const file of files) {
    if (file.size > MAX_UPLOAD_BYTES) return { errors: { images: [`A foto "${file.name}" é demasiado grande.`] }, values };
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = detectImageExtension(bytes);
    if (!ext) return { errors: { images: [`"${file.name}" não é uma imagem JPG, PNG ou WebP.`] }, values };
    images.push({ bytes, ext });
  }
  if (images.length && !uploadsAvailable()) {
    return {
      errors: { images: ["O envio de fotos está indisponível de momento. Envie o pedido sem fotos."] },
      values,
    };
  }

  const product = data.productSlug
    ? await prisma.product.findUnique({ where: { slug: data.productSlug }, select: { id: true, name: true } })
    : null;

  let imageUrls: string[] = [];
  try {
    imageUrls = await saveImages("cotacoes", images);
  } catch (error) {
    console.error("[quotes] Falha ao guardar fotos:", error);
    return { errors: { images: ["Não foi possível guardar as fotos. Tente novamente ou envie sem fotos."] }, values };
  }

  // Signed in: the request goes straight to the account. Otherwise it is
  // linked to the account with this email (created now if needed), which
  // the customer unlocks with the emailed 6-digit code.
  const current = await getCurrentUser();
  let userId: string;
  let emailConfirmed = false;
  if (current) {
    userId = current.id;
    emailConfirmed = current.emailVerified && current.email === data.email;
    // First address this customer gives us: keep it in the account too.
    if ((await prisma.address.count({ where: { userId } })) === 0) {
      await prisma.address.create({
        data: {
          userId,
          label: "Principal",
          recipientName: data.name,
          phone: data.phone,
          province: data.province,
          city: data.city,
          neighborhood: "",
          street: data.address || "",
          isDefault: true,
        },
      });
    }
  } else {
    const existing = await prisma.user.findUnique({ where: { email: data.email }, select: { id: true } });
    userId =
      existing?.id ??
      (
        await prisma.user.create({
          data: {
            name: data.name,
            email: data.email,
            phone: data.phone,
            company: data.company || null,
            taxId: data.taxId || null,
            passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10),
            hasPassword: false,
            // The address given here becomes the new account's first address.
            addresses: {
              create: {
                label: "Principal",
                recipientName: data.name,
                phone: data.phone,
                province: data.province,
                city: data.city,
                neighborhood: "",
                street: data.address || "",
                isDefault: true,
              },
            },
          },
          select: { id: true },
        })
      ).id;
  }

  const number = generateQuoteNumber();
  const quote = await prisma.quoteRequest.create({
    data: {
      number,
      type: data.type,
      userId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company || null,
      taxId: data.taxId || null,
      province: data.province,
      city: data.city,
      address: data.address || null,
      productId: product?.id ?? null,
      productName: product?.name ?? null,
      description: data.description || null,
      details,
      images: imageUrls,
      emailConfirmed,
    },
  });

  const summary = {
    number,
    typeLabel: QUOTE_TYPE_LABELS[data.type],
    name: data.name,
    email: data.email,
    phone: data.phone,
    company: data.company ? `${data.company}${data.taxId ? ` (NUIT ${data.taxId})` : ""}` : null,
    productName: product?.name ?? null,
    description: data.description || null,
    details: [
      { label: "Localização", value: [data.address, data.city, PROVINCE_LABELS[data.province]].filter(Boolean).join(", ") },
      ...describeQuoteDetails(data.type, details),
    ],
    images: imageUrls,
  };
  const site = getSiteUrl();
  const settings = await getSiteSettings();
  await sendEmail({
    to: settings.email,
    subject: `Novo pedido de cotação ${number} (${summary.typeLabel})`,
    html: newQuoteAdminEmail(summary, `${site}/admin/cotacoes/${quote.id}`),
  });
  revalidatePath("/admin/cotacoes");

  if (current) {
    await sendEmail({
      to: data.email,
      subject: `Recebemos o seu pedido de cotação ${number}`,
      html: quoteReceivedEmail(summary, `${site}/conta/cotacoes/${number}`),
    });
    redirect(`/conta/cotacoes/${number}?enviado=1`);
  }

  await issueVerificationCode(userId, data.email, number);
  await setPendingAccount({ userId, email: data.email, quoteNumber: number });
  redirect("/cotacao/confirmar");
}

/** Code typed on /cotacao/confirmar: confirms the email and signs the customer in. */
export async function verifyQuoteCode(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const pending = await getPendingAccount();
  if (!pending) return { message: "Este pedido de confirmação expirou. Envie o pedido de cotação novamente ou entre na sua conta." };

  const before = await prisma.user.findUniqueOrThrow({ where: { id: pending.userId }, select: { emailVerified: true } });
  const result = await confirmCode(pending.userId, String(formData.get("code") ?? ""));
  if (!result.ok) return { errors: { code: [result.error] } };

  if (!before.emailVerified) {
    // Only now is this address proved: a password set earlier may be someone else's.
    await prisma.user.update({
      where: { id: pending.userId },
      data: { passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10), hasPassword: false },
    });
  }
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: pending.userId },
    select: { hasPassword: true, usesGoogle: true, emailVerificationCodeSentAt: true },
  });
  await clearPendingAccount();
  await createSession(pending.userId);
  const quotePage = pending.quoteNumber ? `/conta/cotacoes/${pending.quoteNumber}?confirmado=1` : "/conta/cotacoes?confirmado=1";
  redirect(needsPassword(user) ? "/definir-senha" : quotePage);
}

export async function resendQuoteCode(): Promise<{ ok: boolean; message: string }> {
  const pending = await getPendingAccount();
  if (!pending) return { ok: false, message: "Este pedido de confirmação expirou. Envie o pedido novamente." };
  return resendCode(pending.userId, pending.email);
}

/** First password for an account that was created from a quote request. */
export async function setInitialPassword(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const current = await getCurrentUser();
  if (!current) redirect("/entrar");
  if (!current.emailVerified) redirect("/verificar-email");

  const validated = resetPasswordSchema.safeParse({ password: formData.get("password") });
  if (!validated.success) return { errors: validated.error.flatten().fieldErrors };

  const user = await prisma.user.findUniqueOrThrow({ where: { id: current.id }, select: { hasPassword: true } });
  if (user.hasPassword) redirect("/conta");

  await prisma.user.update({
    where: { id: current.id },
    data: { passwordHash: await bcrypt.hash(validated.data.password, 10), hasPassword: true },
  });
  await createSession(current.id);
  redirect("/conta/cotacoes?senha=definida");
}

/** What the customer is told when the company moves a request to this status. */
const STATUS_NOTICES: Partial<Record<QuoteStatus, string>> = {
  EM_ANALISE: "O seu pedido está a ser analisado pela nossa equipa. Enviamos a cotação em breve.",
  ACEITE: "O seu pedido foi confirmado. A nossa equipa vai contactá-lo para combinar o pagamento e a entrega.",
  RECUSADA: "Infelizmente não podemos dar seguimento a este pedido. Veja as mensagens na sua área de cliente ou contacte-nos.",
  FECHADA: "O seu pedido foi concluído. Obrigado por escolher a Albimaq.",
};

export async function updateQuote(id: string, _prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  await requireAdmin();
  const validated = adminQuoteUpdateSchema.safeParse({
    status: formData.get("status"),
    adminNotes: formData.get("adminNotes") || "",
  });
  if (!validated.success) return { errors: validated.error.flatten().fieldErrors };

  const before = await prisma.quoteRequest.findUnique({ where: { id } });
  if (!before) return { message: "Pedido não encontrado." };
  const status = validated.data.status;
  const notice = status !== before.status ? STATUS_NOTICES[status] : undefined;

  await prisma.quoteRequest.update({
    where: { id },
    data: {
      status,
      adminNotes: validated.data.adminNotes || null,
      adminUnread: false,
      ...(notice ? { customerUnread: true, lastActivityAt: new Date() } : {}),
    },
  });
  if (notice) {
    await sendEmail({
      to: before.email,
      subject: `Pedido ${before.number}: ${QUOTE_STATUS_CUSTOMER_LABELS[status]}`,
      html: quoteStatusEmail({
        name: before.name,
        number: before.number,
        statusLabel: QUOTE_STATUS_CUSTOMER_LABELS[status],
        message: notice,
        url: `${getSiteUrl()}/conta/cotacoes/${before.number}`,
      }),
    });
  }
  revalidatePath(`/conta/cotacoes/${before.number}`);
  revalidatePath("/admin/cotacoes");
  revalidatePath(`/admin/cotacoes/${id}`);
  revalidatePath("/conta/cotacoes");
  return {
    message: "Pedido atualizado.",
    values: { status: validated.data.status, adminNotes: validated.data.adminNotes ?? "" },
  };
}
