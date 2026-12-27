import { z } from "zod";

/** Limits of the public chat. */
export const MAX_QUESTION = 500;
export const MAX_QUESTIONS = 2;

/** The question, after the one before it (a follow-up only makes sense with it). */
export const chatSchema = z.object({
  questions: z.array(z.string().trim().min(1).max(MAX_QUESTION)).min(1).max(MAX_QUESTIONS),
});

/** Counts hits per key in a time window. In memory, so it is per server instance. */
export function createLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()) => {
    if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] >= windowMs) hits.delete(k);
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) return false;
    hits.set(key, [...recent, now]);
    return true;
  };
}
