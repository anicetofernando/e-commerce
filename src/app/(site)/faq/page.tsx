import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getSiteSettings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Perguntas Frequentes") };
}
export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const tr = await getT();
  const settings = await getSiteSettings();
  const faq = settings.pagesContent.faq;

  return (
    <div>
      <PageHeader title={tr(faq.title)} intro={tr(faq.intro)} />

      <Container className="max-w-3xl py-14">
        <div className="divide-y divide-ink-100 border-y border-ink-100">
          {faq.items.map((item, i) => (
            <details key={i} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-ink-900">
                {tr(item.question)}
                <ChevronDown size={18} className="shrink-0 text-ink-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 leading-relaxed text-ink-600">{tr(item.answer)}</p>
            </details>
          ))}
        </div>

        <div className="mt-8 text-sm text-ink-600">
          {tr("Não encontrou a resposta que procurava?")}{" "}
          <a href={`mailto:${settings.email}`} className="font-semibold text-brand-600 hover:underline">
            {tr("Contacte a nossa equipa")}
          </a>
          .
        </div>
      </Container>
    </div>
  );
}
