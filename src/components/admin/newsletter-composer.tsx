"use client";

import { useState } from "react";
import { sendNewsletter } from "@/actions/newsletter";
import { Button } from "@/components/ui/button";
import { FormAlert, Input, Label, Textarea } from "@/components/ui/field";

/** Writes a newsletter and sends it to every subscriber, a few at a time. */
export function NewsletterComposer({ total }: { total: number }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ tone: "info" | "error" | "success"; text: string } | null>(null);

  async function send(test: boolean) {
    if (!test && !confirm(`Enviar "${subject}" para ${total} subscritor${total === 1 ? "" : "es"}? Não dá para voltar atrás.`)) return;
    setBusy(true);
    setProgress({ tone: "info", text: "A enviar…" });
    let [sent, failed, after] = [0, 0, null as string | null];
    try {
      do {
        const r = await sendNewsletter({ subject, body }, after, test);
        if (r.error) return setProgress({ tone: "error", text: r.error });
        sent += r.sent;
        failed += r.failed;
        after = r.next;
        if (after) setProgress({ tone: "info", text: `A enviar… ${sent + failed} de ${total}. Não feche a página.` });
      } while (after);
      const done = test ? "Teste enviado para o seu email." : `Enviada para ${sent} subscritor${sent === 1 ? "" : "es"}.`;
      setProgress(failed ? { tone: "error", text: `${sent > 0 ? done : ""} ${failed} email${failed === 1 ? " não seguiu" : "s não seguiram"}.`.trim() } : { tone: "success", text: done });
    } catch {
      setProgress({ tone: "error", text: `O envio parou depois de ${sent} emails. Verifique a ligação à internet.` });
    } finally {
      setBusy(false);
    }
  }

  const empty = subject.trim().length < 3 || body.trim().length < 10;
  return (
    <section className="mb-6 max-w-3xl space-y-4 rounded-xl border border-ink-100 bg-white p-5">
      <h2 className="font-bold text-ink-900">Escrever newsletter</h2>
      <FormAlert message={progress?.text} tone={progress?.tone} />
      <div>
        <Label htmlFor="nl-subject">Assunto</Label>
        <Input id="nl-subject" value={subject} maxLength={120} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="nl-body">Texto</Label>
        <Textarea id="nl-body" value={body} className="min-h-48" onChange={(e) => setBody(e.target.value)} />
        <p className="mt-1 text-xs text-ink-400">Vai com o logótipo e os contactos da Albimaq, e com um link para deixar de receber.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" disabled={busy || empty} onClick={() => send(true)}>Enviar teste para mim</Button>
        <Button type="button" disabled={busy || empty || total === 0} onClick={() => send(false)}>Enviar a todos ({total})</Button>
      </div>
    </section>
  );
}
