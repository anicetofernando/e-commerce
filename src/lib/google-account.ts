/** What Google tells us about the person signing in (claims of its ID token). */
export type GoogleProfile = { [claim: string]: unknown; email?: unknown; email_verified?: unknown; name?: unknown; hd?: unknown };

export type GoogleDecision =
  | { action: "create"; email: string; name: string }
  | { action: "enter"; confirmEmail: boolean }
  | { action: "refuse"; reason: GoogleError };

export const GOOGLE_ERRORS = {
  cancelado: "A entrada com o Google foi cancelada.",
  falhou: "Não foi possível entrar com o Google. Tente novamente ou use o email e a palavra-passe.",
  email: "O Google não confirmou este email. Use o email e a palavra-passe.",
  palavra: "Já existe uma conta com este email. Entre com o email e a palavra-passe.",
} as const;
export type GoogleError = keyof typeof GOOGLE_ERRORS;

export const googleErrorMessage = (code: unknown) =>
  typeof code === "string" && Object.hasOwn(GOOGLE_ERRORS, code) ? GOOGLE_ERRORS[code as GoogleError] : undefined;

/**
 * Whether to ask this person to choose a password. Google customers never need
 * one. Accounts from before `usesGoogle` existed are told apart by the 6-digit
 * code: only accounts created from a quote request were sent one.
 */
export const needsPassword = (user: { hasPassword: boolean; usesGoogle: boolean; emailVerificationCodeSentAt: Date | null }) =>
  !user.hasPassword && !user.usesGoogle && user.emailVerificationCodeSentAt !== null;

/**
 * Who may come in with Google. An existing account is only opened when Google
 * runs that mailbox (Gmail, or a company on Google Workspace): for any other
 * address its confirmation may be old. Administrators always use a password.
 */
export function googleDecision(
  profile: GoogleProfile,
  existing: { role: string; emailVerified: boolean } | null,
): GoogleDecision {
  const email = typeof profile.email === "string" ? profile.email.trim().toLowerCase() : "";
  if (!email || profile.email_verified !== true) return { action: "refuse", reason: "email" };
  if (!existing) {
    const name = typeof profile.name === "string" ? profile.name.trim().slice(0, 120) : "";
    return { action: "create", email, name: name || email.split("@")[0] };
  }
  const googleMailbox = email.endsWith("@gmail.com") || (typeof profile.hd === "string" && profile.hd !== "");
  if (existing.role === "ADMIN" || !googleMailbox) return { action: "refuse", reason: "palavra" };
  return { action: "enter", confirmEmail: !existing.emailVerified };
}
