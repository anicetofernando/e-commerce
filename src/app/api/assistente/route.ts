import { getAssistantFacts } from "@/lib/assistant";
import { answerQuestion } from "@/lib/assistant-answer";
import { chatSchema, createLimiter } from "@/lib/assistant-chat";
import { getLang } from "@/lib/i18n/server";

const perMinute = createLimiter(20, 60_000);

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Customer questions, answered on this server with the site's own content. Nothing is sent outside or stored. */
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!perMinute(ip)) return fail("limite", 429);

  const parsed = chatSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("pedido", 400);

  const answer = answerQuestion(parsed.data.questions, await getAssistantFacts(), await getLang());
  return Response.json({ answer }, { headers: { "Cache-Control": "no-store" } });
}
