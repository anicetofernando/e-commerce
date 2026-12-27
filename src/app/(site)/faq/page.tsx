import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Perguntas Frequentes" };
export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const settings = await getSiteSettings();
  const faq = settings.pagesContent.faq;

  return (
    <div>
      <PageHeader title={faq.title} intro={faq.intro} />

      <Container className="max-w-3xl py-14">
        <div className="divide-y divide-ink-100 border-y border-ink-100">
          {faq.items.map((item, i) => (
            <details key={i} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-ink-900">
                {item.question}
                <ChevronDown size={18} className="shrink-0 text-ink-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 leading-relaxed text-ink-600">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-8 text-sm text-ink-600">
          Não encontrou a resposta que procurava?{" "}
          <a href={`mailto:${settings.email}`} className="font-semibold text-brand-600 hover:underline">
            Contacte a nossa equipa
          </a>
          .
        </div>
      </Container>
    </div>
  );
}
