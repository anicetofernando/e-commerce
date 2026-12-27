import Image from "next/image";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEFAULT_PAGES_CONTENT, type ServiceContent, type ServiceKey } from "@/lib/pages-content";

/**
 * Full-width band for one service: used between the home page sections and
 * as the top of the service's own page. With the original background, the
 * machine picture stands on the right; a photo uploaded in the admin is
 * shown on its own instead.
 */
export function ServiceBanner({ id, service, hero = false }: { id: ServiceKey; service: ServiceContent; hero?: boolean }) {
  const Title = hero ? "h1" : "h2";
  const cutout = service.banner === DEFAULT_PAGES_CONTENT.services.items[id].banner;

  return (
    <section className="relative isolate overflow-hidden bg-ink-950">
      <Image
        src={service.banner}
        alt=""
        fill
        sizes="100vw"
        priority={hero}
        className={cn("-z-20 object-cover", cutout && "opacity-35")}
      />
      <div className="absolute inset-0 -z-10 bg-ink-950/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-ink-950 lg:via-ink-950/75 lg:to-transparent" />
      <Container className="grid items-center gap-8 py-14 sm:py-16 lg:min-h-[480px] lg:grid-cols-2">
        <div>
          <Title className="text-3xl font-bold text-white sm:text-4xl">{service.title}</Title>
          <span className="mt-4 block h-1 w-12 bg-brand-500" />
          <p className="mt-6 max-w-lg leading-relaxed text-white/90">{service.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={`/cotacao?tipo=${id}`} size="lg">{service.button}</Button>
            <Button
              href={hero ? "/contacto" : `/servicos/${id}`}
              size="lg"
              variant="outline"
              className="border-white/50 bg-transparent text-white hover:border-white hover:text-white"
            >
              {hero ? "Falar connosco" : "Saber mais"}
            </Button>
          </div>
        </div>
        {cutout && (
          <div className="relative aspect-[3/2] w-full">
            <Image src={service.image} alt={service.imageAlt} fill sizes="(min-width:1024px) 540px, 100vw" priority={hero} className="object-contain" />
          </div>
        )}
      </Container>
    </section>
  );
}
