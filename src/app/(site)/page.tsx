import { Fragment, type ReactNode } from "react";
import { Hero } from "@/components/home/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { PromoBanners } from "@/components/home/promo-banners";
import { BrandsStrip } from "@/components/home/brands-strip";
import { ClientsMarquee } from "@/components/home/clients-marquee";
import { ContactSection } from "@/components/home/contact-section";
import { CtaBand } from "@/components/home/cta-band";
import { ServiceBanner } from "@/components/home/service-banner";
import { ProductTabs } from "@/components/home/product-tabs";
import { TestimonialsSection } from "@/components/home/sections";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { getCategories, getProductsByCondition, getSiteSettings } from "@/lib/data";
import { prisma } from "@/lib/db";
import type { HomeSectionKey } from "@/lib/home-content";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const tr = await getT();
  const [categories, novas, recondicionadas, usadas, brands, settings] = await Promise.all([
    getCategories(),
    getProductsByCondition("NOVO", 8),
    getProductsByCondition("RECONDICIONADO", 8),
    getProductsByCondition("USADO", 8),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    getSiteSettings(),
  ]);

  const services = settings.pagesContent.services.items;

  const sections: Record<HomeSectionKey, ReactNode> = {
    marcas: (
      <Reveal variant="fade">
        <BrandsStrip brands={brands} />
      </Reveal>
    ),
    categorias: (
      <Reveal>
        <CategoryGrid categories={categories} />
      </Reveal>
    ),
    aluguer: <ServiceBanner id="aluguer" service={services.aluguer} />,
    pecas: (
      <section className="py-14 sm:py-16">
        <Container>
          <SectionHeading title={tr("Peças")} href="/loja" hrefLabel={tr("Ver catálogo")} />
          <div className="mt-6">
            <ProductTabs
              tabs={[
                { key: "novas", label: "Peças novas", href: "/loja?condicao=NOVO", products: novas },
                { key: "recondicionadas", label: "Recondicionadas", href: "/loja?condicao=RECONDICIONADO", products: recondicionadas },
                { key: "usadas", label: "Usadas", href: "/loja?condicao=USADO", products: usadas },
              ]}
            />
          </div>
        </Container>
      </section>
    ),
    manutencao: <ServiceBanner id="manutencao" service={services.manutencao} />,
    contactos: <ContactSection />,
    promocoes: <PromoBanners />,
    clientes: <ClientsMarquee />,
    testemunhos: <TestimonialsSection content={settings.homeContent} />,
    contacto: <CtaBand />,
  };

  return (
    <>
      <Hero />
      {settings.homeContent.sectionOrder.map((key) => (
        <Fragment key={key}>{sections[key]}</Fragment>
      ))}
    </>
  );
}
