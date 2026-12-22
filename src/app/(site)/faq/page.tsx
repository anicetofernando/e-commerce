import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Perguntas Frequentes" };
export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const settings = await getSiteSettings();
  const faq = settings.pagesContent.faq;

  return (
    <div>
      <div className="bg-ink-900 py-14">
        <Container>
          <h1 className="text-3xl font-black text-white">{faq.title}</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-300">{faq.intro}</p>
        </Container>
      </div>

      <Container className="max-w-3xl py-14">
        <div className="space-y-3">
          {faq.items.map((item, i) => (
            <details key={i} className="group rounded-lg border border-ink-100 bg-white p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-ink-900">
                {item.question}
                <ChevronDown size={18} className="shrink-0 text-ink-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-600">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 rounded-lg border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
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
