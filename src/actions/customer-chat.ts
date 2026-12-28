"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ThreadFormState } from "@/actions/quote-thread";
import type { QuoteMessageAuthor } from "@/generated/prisma/enums";
import { requireAdmin, requireUser } from "@/lib/auth";
import { findTopic, type Topic } from "@/lib/chat-topics";
import { getSiteSettings } from "@/lib/data";
import { prisma } from "@/lib/db";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { chatMessageEmail } from "@/lib/email-templates";
import { storeFormImages } from "@/lib/upload-form";

const bodySchema = z.string().trim().min(1, "Escreva a sua mensagem.").max(4000, "A mensagem é demasiado longa.");

/** Saves a message; the other side gets one email until they open the conversation. */
async function save(userId: string, topic: Topic, author: QuoteMessageAuthor, authorName: string, formData: FormData): Promise<ThreadFormState & { notify?: boolean; body?: string }> {
  const body = bodySchema.safeParse(formData.get("body"));
  if (!body.success) return { errors: { body: body.error.issues.map((i) => i.message) }, values: { body: String(formData.get("body") ?? "") } };
  const stored = await storeFormImages(formData, "mensagens", 3);
  if ("error" in stored) return { errors: { images: [stored.error] }, values: { body: body.data } };
  const waiting = await prisma.customerMessage.count({ where: { userId, topicKey: topic.key, author, isRead: false } });
  await prisma.customerMessage.create({ data: { userId, topicKey: topic.key, topicLabel: topic.name, author, authorName, body: body.data, images: stored.urls } });
  revalidatePath("/conta", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true, notify: waiting === 0, body: body.data };
}

const NO_TOPIC = { message: "Este assunto já não existe. Escolha outro." };
/** Quotes have their own conversation, in quote-thread.ts. */
async function chatTopic(key: string, userId: string) {
  const topic = await findTopic(key, userId);
  return topic?.kind === "cotacao" ? null : topic;
}

export async function sendChatAsCustomer(topicKey: string, _prev: ThreadFormState, formData: FormData): Promise<ThreadFormState> {
  const user = await requireUser();
  const topic = await chatTopic(topicKey, user.id);
  if (!topic) return NO_TOPIC;
  const { notify, body, ...state } = await save(user.id, topic, "CLIENTE", user.name, formData);
  if (notify && body) {
    await sendEmail({
      to: (await getSiteSettings()).email,
      replyTo: user.email,
      subject: `Mensagem de ${user.name} sobre ${topic.name}`,
      html: chatMessageEmail({ toCompany: true, name: user.name, topic: topic.name, body, url: `${getSiteUrl()}/admin/conversas/${user.id}?assunto=${topic.key}` }),
    });
  }
  return state;
}

export async function sendChatAsCompany(userId: string, topicKey: string, _prev: ThreadFormState, formData: FormData): Promise<ThreadFormState> {
  await requireAdmin();
  const customer = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true } });
  if (!customer) return { message: "Cliente não encontrado." };
  const topic = await chatTopic(topicKey, customer.id);
  if (!topic) return NO_TOPIC;
  const { notify, body, ...state } = await save(customer.id, topic, "EMPRESA", "Albimaq", formData);
  if (notify && body) {
    await sendEmail({
      to: customer.email,
      subject: `Mensagem da Albimaq sobre ${topic.name}`,
      html: chatMessageEmail({ toCompany: false, name: customer.name, topic: topic.name, body, url: `${getSiteUrl()}/conta/mensagens?assunto=${topic.key}` }),
    });
  }
  return state;
}
