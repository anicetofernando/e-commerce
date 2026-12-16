import crypto from "node:crypto";

// Email confirmation by 6-digit code. Pure helpers, kept apart from the
// server actions so the rules can be unit-tested.

export const CODE_TTL_MS = 15 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const MAX_ATTEMPTS = 5;

export function generateCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/** Hash bound to the user, so the same code for two users never gives the same hash. */
export function hashCode(userId: string, code: string): string {
  return crypto.createHash("sha256").update(`${userId}:${code}`).digest("hex");
}

/** Accepts "123 456", "123-456" and similar: keeps only digits. */
export function normalizeCode(input: string): string {
  return input.replace(/\D/g, "");
}

export type CodeState = {
  codeHash: string | null;
  expiresAt: Date | null;
  attempts: number;
};

export type CheckResult = "ok" | "missing" | "expired" | "too-many-attempts" | "wrong";

export function checkCode(userId: string, input: string, state: CodeState, now: Date = new Date()): CheckResult {
  if (!state.codeHash || !state.expiresAt) return "missing";
  if (state.attempts >= MAX_ATTEMPTS) return "too-many-attempts";
  if (state.expiresAt.getTime() < now.getTime()) return "expired";
  const code = normalizeCode(input);
  if (code.length !== 6) return "wrong";
  const a = Buffer.from(hashCode(userId, code), "hex");
  const b = Buffer.from(state.codeHash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? "ok" : "wrong";
}

/** Seconds left before another code may be sent (0 when allowed). */
export function resendWaitSeconds(sentAt: Date | null, now: Date = new Date()): number {
  if (!sentAt) return 0;
  const left = sentAt.getTime() + RESEND_COOLDOWN_MS - now.getTime();
  // Never ask for more than one cooldown, even if sentAt is in the future.
  return left > 0 ? Math.ceil(Math.min(left, RESEND_COOLDOWN_MS) / 1000) : 0;
}
