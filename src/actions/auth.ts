"use server";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { getCurrentUser } from "@/lib/auth";
import { loginSchema, signupSchema, requestPasswordResetSchema, resetPasswordSchema } from "@/lib/validation";
import { sendEmail, getSiteUrl } from "@/lib/email";
import { passwordResetEmail, emailVerificationCodeEmail } from "@/lib/email-templates";
import { isWithinCooldown } from "@/lib/rate-limit";
import {
  CODE_TTL_MS,
  MAX_ATTEMPTS,
  checkCode,
  generateCode,
  hashCode,
  resendWaitSeconds,
} from "@/lib/verification-code";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const RESET_REQUEST_COOLDOWN_MS = 2 * 60 * 1000;

export type AuthFormState =
  | {
      errors?: Record<string, string[]>;
      message?: string;
      /** Submitted values (never passwords), so a form can refill itself after an error. */
      values?: Record<string, string>;
    }
  | undefined;

export async function signup(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const validated = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company"),
    password: formData.get("password"),
  });

  // React resets the form after every submission: send the values back so the
  // visitor doesn't have to retype everything after an error.
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    company: String(formData.get("company") ?? ""),
  };

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors, values };
  }

  const { name, email, phone, company, password } = validated.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { errors: { email: ["Já existe uma conta registada com este email."] }, values };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      phone: phone || null,
      company: company || null,
    },
  });

  await issueVerificationCode(user.id, user.email);

  await createSession(user.id);
  redirect("/verificar-email");
}

/** Creates a fresh 6-digit code for the user, stores its hash and emails it. */
async function issueVerificationCode(userId: string, email: string) {
  const code = generateCode();
  const now = new Date();
  await prisma.user.update({
    where: { id: userId },
    data: {
      emailVerificationCodeHash: hashCode(userId, code),
      emailVerificationCodeExpiresAt: new Date(now.getTime() + CODE_TTL_MS),
      emailVerificationCodeSentAt: now,
      emailVerificationAttempts: 0,
    },
  });
  await sendEmail({
    to: email,
    subject: `${code} é o seu código de confirmação`,
    html: emailVerificationCodeEmail(code),
  });
}

export async function login(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const validated = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  const values = { email: String(formData.get("email") ?? "") };

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors, values };
  }

  const { email, password } = validated.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return { message: "Email ou palavra-passe incorretos.", values };
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return { message: "Email ou palavra-passe incorretos.", values };
  }

  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/conta");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}

const GENERIC_RESET_MESSAGE = "Se existir uma conta com este email, enviámos um link de recuperação.";

export async function requestPasswordReset(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const validated = requestPasswordResetSchema.safeParse({ email: formData.get("email") });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const user = await prisma.user.findUnique({ where: { email: validated.data.email } });

  // Always respond the same way whether the account exists, or a request was
  // already made recently, so the form can't be used to enumerate registered
  // emails or to spam a mailbox with reset links.
  if (!user || isWithinCooldown(user.resetTokenExpiresAt, RESET_TOKEN_TTL_MS, RESET_REQUEST_COOLDOWN_MS)) {
    return { message: GENERIC_RESET_MESSAGE };
  }

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: token, resetTokenExpiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS) },
  });

  const resetUrl = `${getSiteUrl()}/recuperar-senha/${token}`;
  await sendEmail({ to: user.email, subject: "Recuperação de Palavra-passe", html: passwordResetEmail(resetUrl) });

  return { message: GENERIC_RESET_MESSAGE };
}

export async function resetPassword(token: string, _prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const validated = resetPasswordSchema.safeParse({ password: formData.get("password") });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const user = await prisma.user.findUnique({ where: { resetToken: token } });
  if (!user || !user.resetTokenExpiresAt || user.resetTokenExpiresAt.getTime() < Date.now()) {
    return { message: "Este link é inválido ou já expirou. Solicite um novo link de recuperação." };
  }

  const passwordHash = await bcrypt.hash(validated.data.password, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetToken: null, resetTokenExpiresAt: null },
  });

  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/conta");
}

export async function verifyEmail(token: string): Promise<{ success: boolean; message: string }> {
  const user = await prisma.user.findUnique({ where: { emailVerificationToken: token } });
  if (!user) {
    return { success: false, message: "Este link de confirmação é inválido ou já foi utilizado." };
  }

  await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true, emailVerificationToken: null } });
  return { success: true, message: "Email confirmado com sucesso!" };
}

export async function verifyEmailCode(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const current = await getCurrentUser();
  if (!current) redirect("/entrar");
  if (current.emailVerified) redirect("/conta");

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: current.id },
    select: {
      id: true,
      emailVerificationCodeHash: true,
      emailVerificationCodeExpiresAt: true,
      emailVerificationAttempts: true,
    },
  });

  const result = checkCode(user.id, String(formData.get("code") ?? ""), {
    codeHash: user.emailVerificationCodeHash,
    expiresAt: user.emailVerificationCodeExpiresAt,
    attempts: user.emailVerificationAttempts,
  });

  if (result === "wrong") {
    const attempts = user.emailVerificationAttempts + 1;
    await prisma.user.update({ where: { id: user.id }, data: { emailVerificationAttempts: attempts } });
    const left = MAX_ATTEMPTS - attempts;
    return {
      errors: {
        code: [
          left > 0
            ? `Código incorreto. Restam ${left} ${left === 1 ? "tentativa" : "tentativas"}.`
            : "Código incorreto. Peça um novo código.",
        ],
      },
    };
  }
  if (result === "expired") return { errors: { code: ["Este código expirou. Peça um novo código."] } };
  if (result === "too-many-attempts") return { errors: { code: ["Demasiadas tentativas. Peça um novo código."] } };
  if (result === "missing") return { errors: { code: ["Ainda não há código ativo. Peça um novo código."] } };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationCodeHash: null,
      emailVerificationCodeExpiresAt: null,
      emailVerificationAttempts: 0,
    },
  });
  redirect("/conta?email=confirmado");
}

export async function resendVerificationCode(): Promise<{ message: string; ok: boolean }> {
  const current = await getCurrentUser();
  if (!current) {
    return { ok: false, message: "Sessão expirada. Inicie sessão novamente." };
  }
  if (current.emailVerified) {
    return { ok: false, message: "O seu email já está confirmado." };
  }

  const { emailVerificationCodeSentAt } = await prisma.user.findUniqueOrThrow({
    where: { id: current.id },
    select: { emailVerificationCodeSentAt: true },
  });
  const wait = resendWaitSeconds(emailVerificationCodeSentAt);
  if (wait > 0) {
    return { ok: false, message: `Aguarde ${wait} segundos antes de pedir outro código.` };
  }

  await issueVerificationCode(current.id, current.email);
  return { ok: true, message: `Enviámos um novo código para ${current.email}.` };
}
