"use server";

import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { newsletterSchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import type { AuthFormState } from "@/actions/auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { newsletterEmail } from "@/lib/email-templates";
import { unsubscribeToken, validUnsubscribe } from "@/lib/newsletter";

export async function subscribeNewsletter(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const validated = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  await prisma.newsletterSubscriber.upsert({
    where: { email: validated.data.email },
    create: { email: validated.data.email },
    update: {},
  });

  return { message: "Subscrição efetuada com sucesso! Obrigado por se juntar a nós." };
}

export async function deleteNewsletterSubscriber(id: string) {
  await requireAdmin();
  await prisma.newsletterSubscriber.delete({ where: { id } });
  revalidatePath("/admin/newsletter");
}

const BATCH = 10;
const issueSchema = z.object({
  subject: z.string().trim().min(3, "Escreva o assunto.").max(120, "Máximo 120 caracteres."),
  body: z.string().trim().min(10, "Escreva o texto.").max(10000, "O texto é demasiado longo."),
});
export type NewsletterSend = { error?: string; sent: number; failed: number; next: string | null };

/**
 * Sends the newsletter to a few subscribers at a time; the form calls it again
 * with `next` until it is null. With `test`, only the signed-in admin gets it.
 */
export async function sendNewsletter(input: { subject: string; body: string }, after: string | null, test = false): Promise<NewsletterSend> {
  const admin = await requireAdmin();
  const issue = issueSchema.safeParse(input);
  if (!issue.success) return { error: issue.error.issues[0].message, sent: 0, failed: 0, next: null };
  const { subject, body } = issue.data;
  const link = (id: string) => `${getSiteUrl()}/newsletter/sair?id=${id}&t=${unsubscribeToken(id)}`;

  const people = test
    ? [{ id: "teste", email: admin.email }]
    : await prisma.newsletterSubscriber.findMany({ orderBy: { id: "asc" }, where: after ? { id: { gt: after } } : {}, take: BATCH, select: { id: true, email: true } });
  const results = await Promise.all(people.map((p) => sendEmail({ to: p.email, subject, html: newsletterEmail({ subject, body, unsubscribeUrl: link(p.id) }) })));
  const failed = results.filter((r) => r.skipped).length;
  return { sent: people.length - failed, failed, next: !test && people.length === BATCH ? people[people.length - 1].id : null };
}

export async function unsubscribeNewsletter(id: string, token: string) {
  if (validUnsubscribe(id, token)) await prisma.newsletterSubscriber.deleteMany({ where: { id } });
  redirect("/newsletter/sair?feito=1");
}
