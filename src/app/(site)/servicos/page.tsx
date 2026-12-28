import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/data";
import { SERVICE_KEYS } from "@/lib/pages-content";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Serviços") };
}
export const dynamic = "force-dynamic";

export default async function ServicosPage() {
  const tr = await getT();
  const { pagesContent, servicesContent, homeContent } = await getSiteSettings();
  const { services } = pagesContent;
  const list = [
    {
      id: "pecas",
      title: servicesContent.partsTitle,
      description: servicesContent.partsDescription,
      image: homeContent.activities.pecas.image,
      imageAlt: servicesContent.partsTitle,
      button: "Ver catálogo",
      href: "/loja",
    },
    ...SERVICE_KEYS.map((id) => ({ ...services.items[id], id: id as string, href: `/cotacao?tipo=${id}` })),
  ];
  return (
    <div>
      <PageHeader title={tr(services.title)} intro={tr(services.intro)} />

      <Container className="divide-y divide-ink-100">
        {list.map((service) => {
          const { id } = service;
          return (
            <section key={id} id={id} className="grid scroll-mt-32 items-center gap-6 py-10 sm:py-12 md:grid-cols-2 md:gap-12">
              <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-white">
                <Image src={service.image} alt={tr(service.imageAlt)} fill sizes="(max-width: 768px) 100vw, 540px" className="object-contain" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-ink-900 sm:text-2xl">{tr(service.title)}</h2>
                <p className="mt-3 leading-relaxed text-ink-600">{tr(service.description)}</p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Button href={service.href}>{tr(service.button)}</Button>
                  {id !== "pecas" && <Link href={`/servicos/${id}`} className="text-sm font-semibold text-brand-600 hover:underline">{tr("Saber mais")}</Link>}
                </div>
              </div>
            </section>
          );
        })}
      </Container>
    </div>
  );
}
