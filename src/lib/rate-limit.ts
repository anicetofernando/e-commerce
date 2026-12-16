/**
 * True if a token issued with the given expiry (issuedAt = expiresAt - ttlMs)
 * is still within its cooldown window, i.e. a new one shouldn't be issued yet.
 */
export function isWithinCooldown(tokenExpiresAt: Date | null, ttlMs: number, cooldownMs: number, now: Date = new Date()): boolean {
  if (!tokenExpiresAt) return false;
  const elapsed = now.getTime() - (tokenExpiresAt.getTime() - ttlMs);
  // A stored time in the future (clock skew, or an expiry written by older
  // code) must not lock the account out of new requests indefinitely.
  return elapsed >= 0 && elapsed < cooldownMs;
}
