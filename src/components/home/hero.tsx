import { HeroCarousel } from "@/components/home/hero-carousel";
import { getHeroSlides, getSiteSettings } from "@/lib/data";
import { withMachines } from "@/lib/hero-slides";

export async function Hero() {
  const [slides, settings] = await Promise.all([getHeroSlides(), getSiteSettings()]);

  return (
    <section className="relative">
      <HeroCarousel slides={withMachines(slides, settings.servicesContent.machines)} badges={settings.homeContent.heroBadges} />
    </section>
  );
}
