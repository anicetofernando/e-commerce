import type { QuoteMessageAuthor } from "@/generated/prisma/enums";
import { formatDateTime, cn } from "@/lib/utils";

type Message = { id: string; author: QuoteMessageAuthor; authorName: string; body: string; images: string[]; createdAt: Date };

/** Messages of a quote, the viewer's own on the right. */
export function QuoteConversation({ messages, viewer }: { messages: Message[]; viewer: QuoteMessageAuthor }) {
  if (messages.length === 0) {
    return <p className="rounded-lg bg-ink-50 px-4 py-6 text-center text-sm text-ink-500">Ainda não há mensagens.</p>;
  }
  return (
    <ol className="space-y-3">
      {messages.map((m) => {
        const mine = m.author === viewer;
        return (
          <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-xl px-4 py-2.5 text-sm",
                mine ? "rounded-br-sm bg-brand-600 text-white" : "rounded-bl-sm bg-ink-100 text-ink-900",
              )}
            >
              <p className={cn("mb-0.5 text-xs font-semibold", mine ? "text-white/80" : "text-ink-500")}>
                {m.author === "EMPRESA" ? "Albimaq" : m.authorName} · {formatDateTime(m.createdAt)}
              </p>
              <p className="whitespace-pre-line">{m.body}</p>
              {m.images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.images.map((url, i) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer" className="block h-16 w-16 overflow-hidden rounded-md bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element -- photos stored on Cloudinary */}
                      <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
