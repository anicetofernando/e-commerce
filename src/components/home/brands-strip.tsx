import Image from "next/image";
import { Container } from "@/components/ui/container";
import { BRAND_LOGOS } from "@/lib/brand-logos";
import { getT } from "@/lib/i18n/server";

export async function BrandsStrip({ brands }: { brands: { id: string; name: string; slug: string }[] }) {
  const tr = await getT();
  return (
    <section aria-label={tr("Marcas")} className="bg-ink-50/60 pt-2 pb-10 sm:pb-12">
      <Container>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-ink-100 bg-ink-100 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => {
            const logo = BRAND_LOGOS[b.slug];
            return (
              <div
                key={b.id}
                className="flex h-24 items-center justify-center bg-white px-6 transition-colors hover:bg-ink-50 sm:h-28"
              >
                {logo ? (
                  <Image
                    src={logo}
                    alt={b.name}
                    width={160}
                    height={80}
                    className="h-auto max-h-12 w-auto max-w-full object-contain sm:max-h-14"
                  />
                ) : (
                  <span className="text-lg font-black tracking-tight text-ink-700">{b.name}</span>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
