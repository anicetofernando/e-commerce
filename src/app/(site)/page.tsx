import { Hero } from "@/components/home/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { PromoBanners } from "@/components/home/promo-banners";
import { BrandsStrip } from "@/components/home/brands-strip";
import { ClientsMarquee } from "@/components/home/clients-marquee";
import { CtaBand } from "@/components/home/cta-band";
import { ProductTabs } from "@/components/home/product-tabs";
import { AboutSection, ActivitiesSection, ContactSection, NewsSection, PromiseBand, TestimonialsSection } from "@/components/home/sections";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { whatsappLink } from "@/components/layout/whatsapp";
import { getBlogPosts, getCategories, getFeaturedProducts, getPopularProducts, getNewProducts, getSiteSettings } from "@/lib/data";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [categories, featured, popular, recent, brands, posts, settings] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getPopularProducts(8),
    getNewProducts(8),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    getBlogPosts(3),
    getSiteSettings(),
  ]);

  return (
    <>
      <Hero />
      <Reveal variant="fade">
        <BrandsStrip brands={brands} />
      </Reveal>
      <ActivitiesSection content={settings.homeContent} />
      <PromiseBand content={settings.homeContent} />
      <Reveal>
        <CategoryGrid categories={categories} />
      </Reveal>

      {featured.length > 0 && (
        <section className="bg-ink-50/60 py-14 sm:py-16">
          <Container>
            <Reveal>
              <SectionHeading title="Produtos em Destaque" href="/loja" centered />
            </Reveal>
            <Reveal delay={120} className="mt-8">
              <ProductTabs
                tabs={[
                  { key: "populares", label: "Mais Populares", products: popular },
                  { key: "destaques", label: "Destaques", products: featured },
                  { key: "novidades", label: "Novidades", products: recent },
                ]}
              />
            </Reveal>
          </Container>
        </section>
      )}

      <Reveal variant="fade">
        <CtaBand />
      </Reveal>
      <AboutSection stats={settings.homeStats} content={settings.homeContent} />
      <div className="pt-14 sm:pt-16">
        <PromoBanners />
      </div>
      <ClientsMarquee />
      <TestimonialsSection content={settings.homeContent} />
      <NewsSection posts={posts} content={settings.homeContent} />
      <ContactSection
        content={settings.homeContent}
        phone={settings.phonePrimary}
        address={settings.address}
        hours={settings.hours}
        whatsappHref={whatsappLink(settings.whatsapp)}
      />
    </>
  );
}
