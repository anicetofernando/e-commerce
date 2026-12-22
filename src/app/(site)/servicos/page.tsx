import type { Metadata } from "next";
import Image from "next/image";
import { Truck, Wrench, ClipboardCheck, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSiteSettings } from "@/lib/data";
import { SERVICE_KEYS, type ServiceKey } from "@/lib/pages-content";

export const metadata: Metadata = { title: "Serviços" };
export const dynamic = "force-dynamic";

const SERVICE_ICONS: Record<ServiceKey, LucideIcon> = { aluguer: Truck, transporte: Wrench, manutencao: ClipboardCheck };

export default async function ServicosPage() {
  const { services } = (await getSiteSettings()).pagesContent;
  return (
    <div>
      <div className="bg-ink-900 py-14">
        <Container>
          <p className="mb-2 text-xs font-bold tracking-widest text-brand-400 uppercase">{services.eyebrow}</p>
          <h1 className="max-w-2xl text-3xl font-black text-white sm:text-4xl">{services.title}</h1>
          <p className="mt-3 max-w-xl text-sm text-ink-300">{services.intro}</p>
        </Container>
      </div>

      {SERVICE_KEYS.map((id, i) => {
        const service = services.items[id];
        const Icon = SERVICE_ICONS[id];
        return (
        <section
          key={id}
          id={id}
          className={cn("scroll-mt-24 py-14 sm:py-16", i % 2 === 1 && "bg-ink-50/60")}
        >
          <Container
            className={cn(
              "grid items-center gap-10 lg:grid-cols-2",
              i % 2 === 1 && "lg:[&>*:first-child]:order-2",
            )}
          >
            <div>
              <Icon className="mb-4 text-brand-600" size={32} />
              <h2 className="text-2xl font-bold text-ink-900 sm:text-3xl">{service.title}</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-600">{service.description}</p>
              <div className="mt-6">
                <Button href={`/cotacao?tipo=${id}`}>{service.button}</Button>
              </div>
            </div>
            <div className="relative h-64 sm:h-80">
              <Image src={service.image} alt={service.imageAlt} fill sizes="(max-width: 1024px) 90vw, 480px" className="object-contain" />
            </div>
          </Container>
        </section>
        );
      })}
    </div>
  );
}
