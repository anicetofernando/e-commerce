"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ThreadFormState } from "@/actions/quote-thread";
import type { QuoteMessageAuthor } from "@/generated/prisma/enums";
import { requireAdmin, requireUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { prisma } from "@/lib/db";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { chatMessageEmail } from "@/lib/email-templates";
import { storeFormImages } from "@/lib/upload-form";

const bodySchema = z.string().trim().min(1, "Escreva a sua mensagem.").max(4000, "A mensagem é demasiado longa.");

/** Saves a message; the other side gets one email until they open the conversation. */
async function save(userId: string, author: QuoteMessageAuthor, authorName: string, formData: FormData): Promise<ThreadFormState & { notify?: boolean; body?: string }> {
  const body = bodySchema.safeParse(formData.get("body"));
  if (!body.success) return { errors: { body: body.error.issues.map((i) => i.message) }, values: { body: String(formData.get("body") ?? "") } };
  const stored = await storeFormImages(formData, "mensagens", 3);
  if ("error" in stored) return { errors: { images: [stored.error] }, values: { body: body.data } };
  const waiting = await prisma.customerMessage.count({ where: { userId, author, isRead: false } });
  await prisma.customerMessage.create({ data: { userId, author, authorName, body: body.data, images: stored.urls } });
  revalidatePath("/conta", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true, notify: waiting === 0, body: body.data };
}

export async function sendChatAsCustomer(_prev: ThreadFormState, formData: FormData): Promise<ThreadFormState> {
  const user = await requireUser();
  const { notify, body, ...state } = await save(user.id, "CLIENTE", user.name, formData);
  if (notify && body) {
    await sendEmail({
      to: (await getSiteSettings()).email,
      replyTo: user.email,
      subject: `Mensagem de ${user.name}`,
      html: chatMessageEmail({ toCompany: true, name: user.name, body, url: `${getSiteUrl()}/admin/conversas/${user.id}` }),
    });
  }
  return state;
}

export async function sendChatAsCompany(userId: string, _prev: ThreadFormState, formData: FormData): Promise<ThreadFormState> {
  await requireAdmin();
  const customer = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true } });
  if (!customer) return { message: "Cliente não encontrado." };
  const { notify, body, ...state } = await save(customer.id, "EMPRESA", "Albimaq", formData);
  if (notify && body) {
    await sendEmail({
      to: customer.email,
      subject: "Tem uma nova mensagem da Albimaq",
      html: chatMessageEmail({ toCompany: false, name: customer.name, body, url: `${getSiteUrl()}/conta/mensagens` }),
    });
  }
  return state;
}
