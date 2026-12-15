import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { CONTACT_INFO } from "@/lib/constants";

const REPLY_TO = "info@albimaq.co.mz";

// Preferred: the company's own mailbox on cPanel (SMTP), so emails come from
// @albimaq.co.mz with the domain's existing SPF/DKIM. Resend stays as an
// alternative. With neither configured, emails are only logged.
const smtp =
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 465,
        secure: (Number(process.env.SMTP_PORT) || 465) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
    : null;

const resend = !smtp && process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function fromAddress() {
  return (
    process.env.EMAIL_FROM?.trim() ||
    (smtp ? `${CONTACT_INFO.companyName} <${process.env.SMTP_USER}>` : `${CONTACT_INFO.companyName} <onboarding@resend.dev>`)
  );
}

/** Temporary diagnostics: checks the SMTP login and optionally sends one test email. */
export async function diagnoseSmtp(testTo?: string) {
  if (!smtp) return { configured: false as const };
  const describe = (error: unknown) => {
    const e = error as { code?: string; responseCode?: number; command?: string; response?: string; message?: string };
    return { code: e.code, responseCode: e.responseCode, command: e.command, response: e.response, message: e.message };
  };
  const base = { configured: true as const, host: process.env.SMTP_HOST, port: process.env.SMTP_PORT, user: process.env.SMTP_USER, from: fromAddress() };
  try {
    await smtp.verify();
  } catch (error) {
    return { ...base, verify: "failed", error: describe(error) };
  }
  if (!testTo) return { ...base, verify: "ok" };
  try {
    const info = await smtp.sendMail({ from: fromAddress(), replyTo: REPLY_TO, to: testTo, subject: "Teste de email da loja Albimaq", text: "Se recebeu este email, o envio da loja está a funcionar." });
    return { ...base, verify: "ok", send: { accepted: info.accepted, rejected: info.rejected, response: info.response } };
  } catch (error) {
    return { ...base, verify: "ok", send: "failed", error: describe(error) };
  }
}

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

/**
 * Sends a transactional email via cPanel SMTP or Resend. If neither is configured
 * (e.g. local dev), the email is logged instead of sent so the surrounding
 * flow (checkout, contact, password reset) never fails because of it.
 */
export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (smtp) {
    try {
      await smtp.sendMail({ from: fromAddress(), replyTo: REPLY_TO, to, subject, html });
      return { skipped: false };
    } catch (error) {
      console.error("[email] Falha ao enviar email por SMTP:", error);
      return { skipped: true };
    }
  }

  if (!resend) {
    // Logging the body (not just the subject) means links inside it — e.g.
    // password reset, email verification — are still reachable in local dev
    // without a Resend key configured.
    console.warn(`[email] Envio de email não configurado (SMTP_* ou RESEND_API_KEY) — email para "${to}" não enviado. Assunto: ${subject}\n${html}`);
    return { skipped: true };
  }

  try {
    await resend.emails.send({
      from: fromAddress(),
      replyTo: REPLY_TO,
      to,
      subject,
      html,
    });
    return { skipped: false };
  } catch (error) {
    console.error("[email] Falha ao enviar email:", error);
    return { skipped: true };
  }
}
