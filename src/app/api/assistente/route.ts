import Anthropic from "@anthropic-ai/sdk";
import { assistantEnabled, buildAssistantPrompt } from "@/lib/assistant";
import { chatSchema, createLimiter } from "@/lib/assistant-chat";

export const maxDuration = 60;

const perMinute = createLimiter(8, 60_000);
const perDay = createLimiter(80, 24 * 60 * 60_000);

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Customer questions: answers as plain text, streamed as it is written. */
export async function POST(request: Request) {
  if (!assistantEnabled()) return fail("indisponivel", 503);

  // Only our own pages may use it.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("origem", 403);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!perMinute(ip) || !perDay(ip)) return fail("limite", 429);

  const parsed = chatSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("pedido", 400);

  const client = new Anthropic({ maxRetries: 1, timeout: 50_000 });
  const stream = client.beta.messages.stream(
    {
      model: "claude-opus-5-6",
      max_tokens: 4000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: await buildAssistantPrompt(), cache_control: { type: "ephemeral" } }],
      messages: parsed.data.messages.map((m) => ({ role: m.role, content: m.text })),
    },
    { signal: request.signal },
  );

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sent = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const { stop_reason, usage } = await stream.finalMessage();
        if (stop_reason !== "end_turn") console.warn("[assistente] stop_reason:", stop_reason);
        console.info("[assistente] tokens:", usage.input_tokens, usage.cache_read_input_tokens, usage.output_tokens);
        controller.close();
      } catch (error) {
        // An aborted request is just the customer closing the page.
        if (!request.signal.aborted) {
          if (error instanceof Anthropic.AuthenticationError) console.error("[assistente] chave da API inválida");
          else if (error instanceof Anthropic.RateLimitError) console.error("[assistente] limite da API atingido");
          else if (error instanceof Anthropic.APIError) console.error("[assistente] API:", error.status, error.message);
          else console.error("[assistente]", error);
        }
        // Nothing written yet: an empty answer, which the page shows as a problem.
        if (sent) controller.error(error);
        else controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
