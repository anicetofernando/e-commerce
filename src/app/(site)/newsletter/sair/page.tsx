import type { Metadata } from "next";
import { unsubscribeNewsletter } from "@/actions/newsletter";
import { Container } from "@/components/ui/container";
import { SubmitButton } from "@/components/ui/submit-button";
import { getT } from "@/lib/i18n/server";
import { validUnsubscribe } from "@/lib/newsletter";

export const metadata: Metadata = { title: "Newsletter", robots: { index: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ id?: string; t?: string; feito?: string }> }) {
  const tr = await getT();
  const { id = "", t = "", feito } = await searchParams;
  const valid = Boolean(id) && validUnsubscribe(id, t);
  return (
    <Container className="max-w-xl py-16">
      <h1 className="text-2xl font-bold text-ink-900">{tr("Newsletter")}</h1>
      {feito ? (
        <p className="mt-3 text-ink-600">{tr("Já não vai receber a nossa newsletter.")}</p>
      ) : valid ? (
        <>
          <p className="mt-3 mb-6 text-ink-600">{tr("Quer deixar de receber a newsletter da Albimaq?")}</p>
          <form action={unsubscribeNewsletter.bind(null, id, t)}>
            <SubmitButton>{tr("Deixar de receber")}</SubmitButton>
          </form>
        </>
      ) : (
        <p className="mt-3 text-ink-600">{tr("Este endereço não é válido. Use o que vem no fim do email.")}</p>
      )}
    </Container>
  );
}
