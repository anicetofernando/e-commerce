import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/data";
import { formatStatNumber } from "@/lib/site-content";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Sobre Nós") };
}
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const tr = await getT();
  const { homeStats, pagesContent } = await getSiteSettings();
  const about = pagesContent.about;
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
          {homeStats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-ink-600">{tr(stat.label)}</dt>
              <dd className="text-2xl font-bold text-ink-900">
                {formatStatNumber(stat.value)}
                {stat.suffix}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 text-xl font-bold text-ink-900">{tr(about.valuesTitle)}</h2>
        <div className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {about.values.map((v, i) => (
            <div key={i}>
              <h3 className="font-bold text-ink-900">{tr(v.title)}</h3>
              <p className="mt-1 leading-relaxed text-ink-600">{tr(v.text)}</p>
            </div>
          ))}
        </div>

        <Button href="/loja" className="mt-10">{tr(about.button)}</Button>
      </Container>
    </div>
  );
}
