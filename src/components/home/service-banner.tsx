import Image from "next/image";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { DEFAULT_PAGES_CONTENT, type ServiceContent, type ServiceKey } from "@/lib/pages-content";
import { getT } from "@/lib/i18n/server";

/** Clip shown over the original photo; a photo uploaded in the admin replaces it. */
const VIDEOS: Partial<Record<ServiceKey, string>> = { manutencao: "/videos/reparacao.mp4" };

/**
 * Full-width band for one service: used between the home page sections and
 * as the top of the service's own page. The photo fills the right side and
 * fades into the dark background; on a phone it sits above the text.
 */
export async function ServiceBanner({ id, service, hero = false }: { id: ServiceKey; service: ServiceContent; hero?: boolean }) {
  const tr = await getT();
  const Title = hero ? "h1" : "h2";
  const original = service.banner === DEFAULT_PAGES_CONTENT.services.items[id].banner;
  const video = original ? VIDEOS[id] : undefined;
  // The original transport photo is another company's machine: show our own picture instead.
  const cutout = original && id === "transporte";

  return (
    <section className="relative isolate overflow-hidden bg-ink-950">
      <div className="band-fade relative aspect-video overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[72%]">
        {!cutout && (
          <Image src={service.banner} alt="" fill sizes="(min-width:1024px) 62vw, 100vw" priority={hero} className="object-cover" />
        )}
        {video && (
          <video
            src={video}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
          />
        )}
        {cutout && (
          <Image src={service.image} alt={tr(service.imageAlt)} fill sizes="(min-width:1024px) 62vw, 100vw" priority={hero} className="object-contain p-4 lg:p-10" />
        )}
      </div>
      <Container className="relative py-10 sm:py-12 lg:flex lg:min-h-[480px] lg:items-center">
        <div className="lg:w-[42%]">
          <Title className="text-3xl font-bold text-white sm:text-4xl">{tr(service.title)}</Title>
          <p className="mt-5 max-w-lg leading-relaxed text-white/90">{tr(service.description)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={`/cotacao?tipo=${id}`} size="lg">{tr(service.button)}</Button>
            <Button
              href={hero ? "/contacto" : `/servicos/${id}`}
              size="lg"
              variant="outline"
              className="border-white/50 bg-transparent text-white hover:border-white hover:text-white"
            >
              {hero ? tr("Falar connosco") : tr("Saber mais")}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
