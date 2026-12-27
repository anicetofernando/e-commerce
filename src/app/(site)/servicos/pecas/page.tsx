import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CategoryGrid } from "@/components/home/category-grid";
import { OtherServices } from "@/components/services/other-services";
import { PartGallery } from "@/components/services/part-gallery";
import { getCategories, getPartPhotos, getSiteSettings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  const { partsTitle, partsDescription } = (await getSiteSettings()).servicesContent;
  return { title: tr(partsTitle), description: tr(partsDescription) };
}

export default async function PartsServicePage() {
  const tr = await getT();
  const { servicesContent: c } = await getSiteSettings();
  const [photos, categories] = [await getPartPhotos(), await getCategories()];

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-ink-950">
        <div className="band-fade relative aspect-video overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[72%]">
          <Image src={c.partsBanner} alt="" fill priority sizes="(min-width:1024px) 62vw, 100vw" className="object-cover" />
        </div>
        <Container className="relative py-10 sm:py-12 lg:flex lg:min-h-[480px] lg:items-center">
          <div className="lg:w-[42%]">
            <h1 className="text-3xl font-bold text-white sm:text-4xl">{tr(c.partsTitle)}</h1>
            <p className="mt-5 max-w-lg leading-relaxed text-white/90">{tr(c.partsDescription)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/loja" size="lg">{tr("Ver catálogo")}</Button>
              <Button href="/cotacao?tipo=venda" size="lg" variant="outline" className="border-white/50 bg-transparent text-white hover:border-white hover:text-white">
                {tr("Pedir Cotação")}
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {photos.length > 0 && (
        <Container className="py-12 sm:py-14">
          <h2 className="text-2xl font-bold text-ink-900">{tr(c.photosTitle)}</h2>
          <p className="mt-2 mb-7 text-ink-600">{tr(c.photosIntro)}</p>
          <PartGallery photos={photos} />
        </Container>
      )}

      <div className="border-t border-ink-100">
        <CategoryGrid categories={categories} />
      </div>
      <OtherServices current="pecas" />
    </div>
  );
}
