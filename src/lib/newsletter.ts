import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** Signature of the unsubscribe link, so nobody can remove someone else. */
export const unsubscribeToken = (id: string) =>
  createHmac("sha256", process.env.SESSION_SECRET ?? "dev-only-secret").update(`newsletter:${id}`).digest("hex").slice(0, 32);

export function validUnsubscribe(id: string, token: string) {
  const [a, b] = [Buffer.from(unsubscribeToken(id)), Buffer.from(token)];
  return a.length === b.length && timingSafeEqual(a, b);
}
