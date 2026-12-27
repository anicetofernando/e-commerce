import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ServiceBanner } from "@/components/home/service-banner";
import { whatsappLink } from "@/components/layout/whatsapp";
import { getSiteSettings } from "@/lib/data";
import { SERVICE_KEYS, type ServiceKey } from "@/lib/pages-content";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const DETAILS_TITLE: Record<ServiceKey, string> = {
  aluguer: "Máquinas para alugar",
  transporte: "O que transportamos",
  manutencao: "O que reparamos",
};

const isService = (v: string): v is ServiceKey => (SERVICE_KEYS as string[]).includes(v);

type Props = { params: Promise<{ servico: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { servico } = await params;
  if (!isService(servico)) return {};
  const service = (await getSiteSettings()).pagesContent.services.items[servico];
  const tr = await getT();
  return { title: tr(service.title), description: tr(service.description) };
}

export default async function ServicePage({ params }: Props) {
  const tr = await getT();
  const { servico } = await params;
  if (!isService(servico)) notFound();
  const settings = await getSiteSettings();
  const { items } = settings.pagesContent.services;

  return (
    <div>
      <ServiceBanner id={servico} service={items[servico]} hero />

      <Container className="grid gap-10 py-12 sm:py-14 lg:grid-cols-[2fr_1fr]">
        <div>
          <h2 className="text-xl font-bold text-ink-900 sm:text-2xl">{tr(DETAILS_TITLE[servico])}</h2>
          <ul className="mt-5 grid gap-x-10 border-t border-ink-100 sm:grid-cols-2">
            {items[servico].details.map((d) => (
              <li key={d} className="border-b border-ink-100 py-3 text-ink-700">{tr(d)}</li>
            ))}
          </ul>
          {items[servico].photos.length > 0 && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {items[servico].photos.map((src) => (
                <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-md bg-ink-100">
                  <Image src={src} alt={tr(items[servico].title)} fill sizes="(min-width:640px) 340px, 100vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-ink-900 sm:text-2xl">{tr("Contacto")}</h2>
          <div className="mt-5 space-y-2.5 border-t border-ink-100 pt-4 text-ink-600">
            <p>
              <a href={`tel:${settings.phonePrimary.replace(/\s/g, "")}`} className="font-semibold text-ink-900 hover:text-brand-600">
                {settings.phonePrimary}
              </a>
            </p>
            <p>
              <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                {tr("WhatsApp")}
              </a>
            </p>
            <p>{tr(settings.hours)}</p>
          </div>
        </div>
      </Container>

      <div className="border-t border-ink-100 py-10">
        <Container>
          <h2 className="font-bold text-ink-900">{tr("Outros serviços")}</h2>
          <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
            {SERVICE_KEYS.filter((k) => k !== servico).map((k) => (
              <li key={k}>
                <Link href={`/servicos/${k}`} className="font-semibold text-brand-600 hover:underline">{tr(items[k].title)}</Link>
              </li>
            ))}
            <li>
              <Link href="/loja" className="font-semibold text-brand-600 hover:underline">{tr("Venda de Peças")}</Link>
            </li>
          </ul>
        </Container>
      </div>
    </div>
  );
}
