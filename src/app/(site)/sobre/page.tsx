import type { Metadata } from "next";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { ContentIcon } from "@/components/ui/content-icon";
import { getSiteSettings, getSystemFigures } from "@/lib/data";
import { formatStatNumber, resolveStats } from "@/lib/site-content";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Sobre Nós") };
}
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const tr = await getT();
  const { homeStats, pagesContent, email } = await getSiteSettings();
  const { about, faq } = pagesContent;
  const stats = resolveStats(homeStats, await getSystemFigures());
  return (
    <div>
      <PageHeader title={tr(about.title)} />

      <Container className="py-12 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="text-xl font-bold text-ink-900">{tr(about.storyTitle)}</h2>
            {about.story.map((p, i) => (
              <p key={i} className="mt-4 leading-relaxed text-ink-600">
                {tr(p)}
              </p>
            ))}
          </div>
          <div className="relative aspect-video overflow-hidden rounded-md bg-ink-100">
            <Image src={about.image} alt={tr("Instalações da Albimaq na Beira")} fill sizes="(min-width:1024px) 540px, 100vw" className="object-cover" />
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-ink-100 py-6 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-ink-600">{tr(stat.label)}</dt>
              <dd className="text-3xl font-bold text-brand-600 sm:text-4xl">
                {formatStatNumber(stat.value)}
                {stat.suffix}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-14 text-2xl font-bold text-ink-900">{tr(about.valuesTitle)}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {about.values.map((v, i) => (
            <div key={i} className="rounded-lg border border-ink-100 bg-white p-5 sm:p-6">
              <ContentIcon name={v.icon} />
              <h3 className="mt-4 text-lg leading-snug font-bold text-ink-900">{tr(v.title)}</h3>
              <p className="mt-2 leading-relaxed text-ink-600">{tr(v.text)}</p>
            </div>
          ))}
        </div>

        <Button href="/loja" className="mt-10">{tr(about.button)}</Button>

        {faq.items.length > 0 && (
          <section id="perguntas" className="mt-14 scroll-mt-40 border-t border-ink-100 pt-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-12">
              <div>
                <h2 className="text-2xl font-bold text-ink-900">{tr(faq.title)}</h2>
                <p className="mt-2 text-ink-600">{tr(faq.intro)}</p>
                <p className="mt-4 text-sm text-ink-600">
                  {tr("Não encontrou a resposta que procurava?")}{" "}
                  <a href={`mailto:${email}`} className="font-semibold text-brand-600 hover:underline">{tr("Contacte a nossa equipa")}</a>.
                </p>
              </div>
              <div className="divide-y divide-ink-100 border-y border-ink-100">
                {faq.items.map((item, i) => (
                  <details key={i} className="group py-4">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-ink-900">
                      {tr(item.question)}
                      <ChevronDown size={18} className="shrink-0 text-ink-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 leading-relaxed text-ink-600">{tr(item.answer)}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
