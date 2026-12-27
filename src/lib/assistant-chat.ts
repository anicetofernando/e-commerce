import { z } from "zod";

/** Limits of the public chat: each question costs money, so conversations are kept short. */
export const MAX_QUESTION = 800;
export const MAX_MESSAGES = 21;

export const chatSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(MAX_MESSAGES)
    // Always customer, assistant, customer… and the customer speaks last.
    .refine((list) => list.length % 2 === 1 && list.every((m, i) => m.role === (i % 2 === 0 ? "user" : "assistant")))
    .refine((list) => list.every((m) => m.role === "assistant" || m.text.length <= MAX_QUESTION)),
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
