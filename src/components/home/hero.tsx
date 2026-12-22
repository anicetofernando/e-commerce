import { HeroCarousel } from "@/components/home/hero-carousel";
import { getHeroSlides, getSiteSettings } from "@/lib/data";

export async function Hero() {
  const [slides, settings] = await Promise.all([getHeroSlides(), getSiteSettings()]);

  return (
    <section className="relative">
      <HeroCarousel slides={slides} badges={settings.homeContent.heroBadges} />
    </section>
  );
}
