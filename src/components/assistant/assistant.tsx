"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Headset, SendHorizontal, X } from "lucide-react";
import { useLang } from "@/components/i18n";
import { MAX_MESSAGES, MAX_QUESTION } from "@/lib/assistant-chat";

type Message = { role: "user" | "assistant"; text: string };

const TEXT = {
  pt: {
    title: "Assistente Albimaq",
    note: "Assistente automático. Pode cometer erros: confirme com a equipa antes de decidir.",
    open: "Falar com o assistente",
    close: "Fechar",
    hello: "Olá! Escreva a sua pergunta sobre a Albimaq, as nossas máquinas, peças ou serviços.",
    placeholder: "Escreva a sua pergunta…",
    send: "Enviar",
    typing: "A escrever…",
    error: "Não consegui responder agora. Tente de novo ou fale com a nossa equipa: ",
    limit: "Recebi muitas perguntas seguidas. Aguarde um pouco ou fale com a nossa equipa: ",
  },
  en: {
    title: "Albimaq Assistant",
    note: "Automated assistant. It can make mistakes: please confirm with our team before deciding.",
    open: "Talk to the assistant",
    close: "Close",
    hello: "Hello! Type your question about Albimaq, our machines, parts or services.",
    placeholder: "Type your question…",
    send: "Send",
    typing: "Typing…",
    error: "I could not answer just now. Please try again or contact our team: ",
    limit: "I received many questions in a row. Please wait a little or contact our team: ",
  },
};

/** Turns site paths in an answer into links. Everything else stays plain text. */
function withLinks(text: string, onOpen: () => void): ReactNode[] {
  return text.split(/((?<![\w/.:])\/(?:cotacao|contacto|loja|marcas|servicos|sobre|faq|produto|termos-condicoes)(?:[\w/?=&-]*[\w])?)/g).map((part, i) =>
    i % 2 === 1 ? (
      <Link key={i} href={part} onClick={onOpen} className="font-semibold text-brand-700 underline">
        {part}
      </Link>
    ) : (
      part
    ),
  );
}

/** Floating assistant, bottom-right on every page: the customer asks, it answers. */
export function Assistant({ phone }: { phone: string }) {
  const t = TEXT[useLang()];
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<"error" | "limit" | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, problem, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => setOpen(false);

  async function ask(e?: FormEvent) {
    e?.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    // Long conversations keep only the latest turns, always starting with the customer.
    const history = [...messages, { role: "user" as const, text }].slice(-MAX_MESSAGES);
    setMessages(history);
    setQuestion("");
    setProblem(null);
    setBusy(true);

    let failed: "error" | "limit" | null = null;
    let answer = "";
    try {
      const res = await fetch("/api/assistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) {
        failed = res.status === 429 ? "limit" : "error";
      } else {
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          answer += value;
          setMessages([...history, { role: "assistant", text: answer }]);
        }
        if (!answer.trim()) failed = "error";
      }
    } catch {
      failed = "error";
    }
    if (failed) {
      // Take the unanswered question back to the box, so it can be sent again.
      setMessages(messages);
      setQuestion(text);
      setProblem(failed);
    }
    setBusy(false);
  }

  const waiting = busy && messages.at(-1)?.role === "user";

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label={t.title}
          onKeyDown={(e) => e.key === "Escape" && close()}
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex h-[min(560px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-lg border border-ink-200 bg-white shadow-xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[380px]"
        >
          <header className="flex items-center gap-3 bg-ink-950 px-4 py-3 text-white">
            <Headset size={22} />
            <h2 className="flex-1 font-bold">{t.title}</h2>
            <button type="button" onClick={close} aria-label={t.close} className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-white/10">
              <X size={20} />
            </button>
          </header>

          <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 text-sm leading-relaxed">
            <p className="max-w-[85%] rounded-lg bg-ink-50 px-3.5 py-2.5 text-ink-800">{t.hello}</p>
            {messages.map((m, i) => (
              <p
                key={i}
                className={
                  m.role === "user"
                    ? "ml-auto w-fit max-w-[85%] rounded-lg bg-brand-600 px-3.5 py-2.5 break-words whitespace-pre-wrap text-white"
                    : "w-fit max-w-[85%] rounded-lg bg-ink-50 px-3.5 py-2.5 break-words whitespace-pre-wrap text-ink-800"
                }
              >
                {m.role === "user" ? m.text : withLinks(m.text, () => setOpen(false))}
              </p>
            ))}
            {waiting && <p className="w-fit rounded-lg bg-ink-50 px-3.5 py-2.5 text-ink-500">{t.typing}</p>}
            {problem && (
              <p role="alert" className="max-w-[85%] rounded-lg bg-red-50 px-3.5 py-2.5 text-red-800">
                {t[problem]}
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="font-semibold underline">{phone}</a>
              </p>
            )}
          </div>

          <form onSubmit={ask} className="border-t border-ink-100 p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void ask();
                  }
                }}
                rows={2}
                maxLength={MAX_QUESTION}
                aria-label={t.placeholder}
                placeholder={t.placeholder}
                className="flex-1 resize-none rounded-md border border-ink-200 px-3 py-2 text-base outline-none focus:border-brand-500 sm:text-sm"
              />
              <button
                type="submit"
                disabled={busy || !question.trim()}
                aria-label={t.send}
                className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-40"
              >
                <SendHorizontal size={18} />
              </button>
            </div>
            <p className="mt-2 text-xs text-ink-500">{t.note}</p>
          </form>
        </section>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.open}
          title={t.open}
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 sm:right-5 sm:bottom-5 flex h-14 w-14 items-center justify-center rounded-full bg-ink-950 text-white shadow-lg ring-2 ring-white hover:bg-ink-800"
        >
          <Headset size={26} />
        </button>
      )}
    </>
  );
}
