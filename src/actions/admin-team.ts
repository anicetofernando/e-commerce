"use server";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import type { AuthFormState } from "@/actions/auth";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSiteUrl, sendEmail } from "@/lib/email";
import { adminInviteEmail } from "@/lib/email-templates";
import { adminInviteSchema } from "@/lib/validation";

const LINK_TTL_MS = 60 * 60 * 1000;

type Result = { ok: boolean; message: string };

/** Emails a link where the person chooses a password; it opens the panel. */
async function sendLink(user: { id: string; name: string; email: string }): Promise<Result> {
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.user.update({ where: { id: user.id }, data: { resetToken: token, resetTokenExpiresAt: new Date(Date.now() + LINK_TTL_MS) } });
  const { failed } = await sendEmail({
    to: user.email,
    subject: "Acesso ao painel da Albimaq",
    html: adminInviteEmail(user.name, `${getSiteUrl()}/recuperar-senha/${token}`),
  });
  return failed
    ? { ok: false, message: `O administrador ficou criado, mas o email para ${user.email} não foi enviado. Use «Reenviar link» daqui a pouco.` }
    : { ok: true, message: `Enviámos a ${user.email} um link para escolher a palavra-passe. É válido durante 1 hora.` };
}

export async function addAdmin(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  await requireAdmin();
  const values = { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? "") };
  const validated = adminInviteSchema.safeParse(values);
  if (!validated.success) return { errors: validated.error.flatten().fieldErrors, values };
  const { name, email } = validated.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true, emailVerified: true } });
  if (existing?.role === "ADMIN") return { errors: { email: ["Esta pessoa já é administrador."] }, values };

  // No password works until the person opens the link; a confirmed customer keeps theirs.
  const noPassword = { passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10), hasPassword: false };
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data: { role: "ADMIN", name, ...(!existing.emailVerified && noPassword) } })
    : await prisma.user.create({ data: { name, email, role: "ADMIN", ...noPassword } });

  const { message } = await sendLink(user);
  revalidatePath("/admin/administradores");
  return { message };
}

export async function resendAdminLink(id: string): Promise<Result> {
  await requireAdmin();
  const user = await prisma.user.findFirst({ where: { id, role: "ADMIN" }, select: { id: true, name: true, email: true } });
  return user ? sendLink(user) : { ok: false, message: "Administrador não encontrado." };
}

/** Takes the panel away; the account stays, as a customer. Nobody can remove themselves, so one always remains. */
export async function removeAdmin(id: string): Promise<Result> {
  const me = await requireAdmin();
  if (me.id === id) return { ok: false, message: "Não pode retirar o seu próprio acesso." };
  // A link still waiting to be used must not survive the removal.
  await prisma.user.updateMany({ where: { id, role: "ADMIN" }, data: { role: "CUSTOMER", resetToken: null, resetTokenExpiresAt: null } });
  revalidatePath("/admin/administradores");
  return { ok: true, message: "Acesso ao painel retirado." };
}
