import type { Metadata } from "next";
import { CategoryGrid } from "@/components/home/category-grid";
import { BrandsStrip } from "@/components/home/brands-strip";
import { ClientsMarquee } from "@/components/home/clients-marquee";
import { PromoBanners } from "@/components/home/promo-banners";
import { ProductTabs } from "@/components/home/product-tabs";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { HeroVideo } from "@/components/novo/hero-video";
import { HERO_VIDEO_POSTER, HERO_VIDEO_URL } from "@/components/novo/activities";
import { Reveal } from "@/components/novo/reveal";
import { whatsappLink } from "@/components/novo/whatsapp";
import { ActivitiesSection, ContactCtaSection, HowItWorksSection, NewsSection, StatsSection } from "@/components/novo/sections";
import { getBlogPosts, getCategories, getFeaturedProducts, getNewProducts, getPopularProducts, getSiteSettings } from "@/lib/data";
import { CONTACT_INFO } from "@/lib/constants";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

// Test page for the new home: only reachable by its link, kept out of search engines.
export const metadata: Metadata = {
  title: "Nova página inicial (teste)",
  robots: { index: false, follow: false },
};

export default async function NovoInicio() {
  const [categories, featured, popular, recent, brands, posts, settings] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getPopularProducts(8),
    getNewProducts(8),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    getBlogPosts(3),
    getSiteSettings(),
  ]);
  const wa = whatsappLink(settings.whatsapp);

  return (
    <>
      <HeroVideo videoUrl={HERO_VIDEO_URL} poster={HERO_VIDEO_POSTER} whatsappHref={wa} />
      <ActivitiesSection />
      <StatsSection />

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

      <HowItWorksSection />
      <PromoBanners />
      <Reveal>
        <BrandsStrip brands={brands} />
      </Reveal>
      <ClientsMarquee />
      <NewsSection posts={posts} />
      <ContactCtaSection
        phone={settings.phonePrimary}
        phoneSecondary={CONTACT_INFO.phoneSecondary}
        address={CONTACT_INFO.address}
        hours={CONTACT_INFO.hours}
        whatsappHref={wa}
      />
    </>
  );
}
