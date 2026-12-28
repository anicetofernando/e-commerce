import "server-only";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { emailVerificationCodeEmail } from "@/lib/email-templates";
import { CODE_TTL_MS, MAX_ATTEMPTS, checkCode, generateCode, hashCode, resendWaitSeconds } from "@/lib/verification-code";

/** Creates a fresh 6-digit code for the user, stores its hash and emails it. False when the email could not be sent. */
export async function issueVerificationCode(userId: string, email: string, quoteNumber?: string): Promise<boolean> {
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
  const { failed } = await sendEmail({
    to: email,
    subject: `${code} é o seu código de confirmação`,
    html: emailVerificationCodeEmail(code, quoteNumber),
  });
  // Nobody received this code, so the page must not say it was sent.
  if (failed) await prisma.user.update({ where: { id: userId }, data: { emailVerificationCodeHash: null } });
  return !failed;
}

/** Sends a new code unless one was sent less than a minute ago. */
export async function resendCode(userId: string, email: string): Promise<{ ok: boolean; message: string }> {
  const { emailVerificationCodeSentAt } = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { emailVerificationCodeSentAt: true },
  });
  const wait = resendWaitSeconds(emailVerificationCodeSentAt);
  if (wait > 0) return { ok: false, message: `Aguarde ${wait} segundos antes de pedir outro código.` };
  if (!(await issueVerificationCode(userId, email))) {
    return { ok: false, message: "Não conseguimos enviar o email agora. Tente de novo daqui a um minuto ou contacte-nos." };
  }
  return { ok: true, message: `Enviámos um novo código para ${email}.` };
}

/**
 * Checks a typed code. On success the email is confirmed (and so are the
 * user's quote requests); otherwise returns the message to show.
 */
export async function confirmCode(userId: string, input: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, emailVerificationCodeHash: true, emailVerificationCodeExpiresAt: true, emailVerificationAttempts: true },
  });

  const result = checkCode(user.id, input, {
    codeHash: user.emailVerificationCodeHash,
    expiresAt: user.emailVerificationCodeExpiresAt,
    attempts: user.emailVerificationAttempts,
  });

  if (result === "ok" || result === "wrong") {
    // Counted in the database before answering, so many guesses sent at once cannot pass the limit.
    const { count } = await prisma.user.updateMany({
      where: { id: user.id, emailVerificationCodeHash: user.emailVerificationCodeHash, emailVerificationAttempts: { lt: MAX_ATTEMPTS } },
      data: { emailVerificationAttempts: { increment: 1 } },
    });
    if (count === 0) return { ok: false, error: "Demasiadas tentativas. Peça um novo código." };
  }
  if (result === "wrong") {
    const left = MAX_ATTEMPTS - user.emailVerificationAttempts - 1;
    return {
      ok: false,
      error:
        left > 0
          ? `Código incorreto. Restam ${left} ${left === 1 ? "tentativa" : "tentativas"}.`
          : "Código incorreto. Peça um novo código.",
    };
  }
  if (result === "expired") return { ok: false, error: "Este código expirou. Peça um novo código." };
  if (result === "too-many-attempts") return { ok: false, error: "Demasiadas tentativas. Peça um novo código." };
  if (result === "missing") return { ok: false, error: "Ainda não há código ativo. Peça um novo código." };

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationCodeHash: null,
        emailVerificationCodeExpiresAt: null,
        emailVerificationAttempts: 0,
      },
    }),
    prisma.quoteRequest.updateMany({ where: { userId: user.id }, data: { emailConfirmed: true } }),
  ]);
  return { ok: true };
}
