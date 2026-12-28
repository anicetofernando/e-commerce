import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { CONTACT_INFO } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data";
import { fillContactTokens } from "@/lib/email-contact";
import { paintEmail } from "@/lib/theme";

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

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

/**
 * Sends a transactional email via cPanel SMTP or Resend. If neither is configured
 * (e.g. local dev), the email is logged instead of sent so the surrounding
 * flow (checkout, contact, password reset) never fails because of it.
 */
export async function sendEmail({
  to,
  subject,
  html,
  replyTo = REPLY_TO,
}: {
  to: string;
  subject: string;
  html: string;
  /** Where "Reply" goes; the company inbox unless given (e.g. the customer, for company notices). */
  replyTo?: string;
}): Promise<{ skipped: boolean; failed?: boolean }> {
  const settings = await getSiteSettings();
  html = fillContactTokens(paintEmail(html, settings.theme), settings);
  subject = fillContactTokens(subject, settings);
  if (smtp) {
    try {
      await smtp.sendMail({ from: fromAddress(), replyTo, to, subject, html });
      return { skipped: false };
    } catch (error) {
      console.error("[email] Falha ao enviar email por SMTP:", error);
      return { skipped: true, failed: true };
    }
  }

  if (!resend) {
    // Logging the body (not just the subject) means links inside it — e.g.
    // password reset, email verification — are still reachable in local dev
    // without a Resend key configured.
    console.warn(`[email] Envio de email não configurado (SMTP_* ou RESEND_API_KEY) — email para "${to}" não enviado. Assunto: ${subject}\n${html}`);
    return { skipped: true, failed: process.env.NODE_ENV === "production" };
  }

  try {
    await resend.emails.send({
      from: fromAddress(),
      replyTo,
      to,
      subject,
      html,
    });
    return { skipped: false };
  } catch (error) {
    console.error("[email] Falha ao enviar email:", error);
    return { skipped: true, failed: true };
  }
}
