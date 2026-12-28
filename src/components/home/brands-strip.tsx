import { Container } from "@/components/ui/container";
import { BrandsCarousel } from "@/components/home/brands-carousel";
import { BRAND_LOGOS } from "@/lib/brand-logos";
import { getT } from "@/lib/i18n/server";

export async function BrandsStrip({ brands }: { brands: { id: string; name: string; slug: string }[] }) {
  const tr = await getT();
  if (brands.length === 0) return null;
  return (
    <section aria-label={tr("Marcas")} className="bg-ink-50/60 pt-2 pb-10 sm:pb-12">
      <Container>
        <BrandsCarousel brands={brands.map((b) => ({ id: b.id, name: b.name, logo: BRAND_LOGOS[b.slug] }))} />
      </Container>
    </section>
  );
}
