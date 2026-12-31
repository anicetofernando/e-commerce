import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AskAboutLink } from "@/components/chat/ask-about-link";
import { Container } from "@/components/ui/container";
import { ServiceBanner } from "@/components/home/service-banner";
import { MachineList } from "@/components/services/machine-list";
import { OtherServices } from "@/components/services/other-services";
import { TradeList } from "@/components/services/trade-list";
import { getSiteSettings } from "@/lib/data";
import { SERVICE_KEYS, type ServiceKey } from "@/lib/pages-content";
import { photoCredits } from "@/lib/stock-photos";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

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
  const { pagesContent, servicesContent: c } = await getSiteSettings();
  const { items } = pagesContent.services;
  const credits = servico === "aluguer" ? photoCredits(c.machines.map((m) => m.image)) : [];
  const [title, intro] = {
    aluguer: [c.machinesTitle, c.machinesIntro],
    transporte: [c.transportTitle, c.transportIntro],
    manutencao: [c.tradesTitle, c.tradesIntro],
  }[servico];

  return (
    <div>
      <ServiceBanner id={servico} service={items[servico]} hero />

      <Container id="lista" className="scroll-mt-40 py-12 sm:py-14">
        <h2 className="text-2xl font-bold text-ink-900">{tr(title)}</h2>
        <p className="mt-2 mb-4 max-w-2xl leading-relaxed text-ink-600">{tr(intro)}</p>
        <AskAboutLink topic={`servico-${servico}`} label="Falar sobre este serviço" className="mb-7" />
        {servico === "aluguer" && <MachineList items={c.machines} service="aluguer" action="Pedir esta máquina" filter />}
        {credits.length > 0 && (
          <p className="mt-8 text-xs leading-relaxed text-ink-500">
            {tr("Fotos ilustrativas")}:{" "}
            {credits.map((f, i) => (
              <span key={f.source}>
                {i > 0 && "; "}
                <a href={f.source} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600">{tr(f.subject)}</a>, {f.author} ({f.licence})
              </span>
            ))}
          </p>
        )}
        {servico === "transporte" && <MachineList items={c.transport} service="transporte" action="Pedir este transporte" />}
        {servico === "manutencao" && <TradeList trades={c.trades} />}
      </Container>

      <OtherServices current={servico} />
    </div>
  );
}
