import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/data";
import { SERVICE_KEYS } from "@/lib/pages-content";

export const metadata: Metadata = { title: "Serviços" };
export const dynamic = "force-dynamic";

export default async function ServicosPage() {
  const { services } = (await getSiteSettings()).pagesContent;
  return (
    <div>
      <PageHeader title={services.title} intro={services.intro} />

      <Container className="divide-y divide-ink-100">
        {SERVICE_KEYS.map((id) => {
          const service = services.items[id];
          return (
            <section key={id} id={id} className="grid scroll-mt-32 items-center gap-6 py-10 sm:py-12 md:grid-cols-2 md:gap-12">
              <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-ink-900">
                <Image src={service.image} alt={service.imageAlt} fill sizes="(max-width: 768px) 100vw, 540px" className="object-cover" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-ink-900 sm:text-2xl">{service.title}</h2>
                <p className="mt-3 leading-relaxed text-ink-600">{service.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Button href={`/cotacao?tipo=${id}`}>{service.button}</Button>
                  <Link href={`/servicos/${id}`} className="text-sm font-semibold text-brand-600 hover:underline">Saber mais</Link>
                </div>
              </div>
            </section>
          );
        })}
      </Container>
    </div>
  );
}
