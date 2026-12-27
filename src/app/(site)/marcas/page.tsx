import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { MachineFinder } from "@/components/home/machine-finder";
import { getBrandsWithModels } from "@/lib/data";
import { EQUIPMENT_TYPE_LABELS } from "@/lib/constants";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Encontrar Peças por Máquina") };
}
export const dynamic = "force-dynamic";

export default async function MarcasPage() {
  const tr = await getT();
  const brands = await getBrandsWithModels();

  return (
    <div>
      <PageHeader title={tr("Peças por máquina")} intro={tr("Escolha a marca e o modelo do equipamento para ver as peças compatíveis.")}>
        <div className="mt-6">
          <MachineFinder brands={brands} />
        </div>
      </PageHeader>

      <Container className="py-14">
        <h2 className="mb-6 text-xl font-bold text-ink-900">{tr("Todas as marcas e modelos")}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <div key={brand.id} className="rounded-lg border border-ink-100 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-bold text-ink-900">{brand.name}</h3>
                <span className="text-xs text-ink-400">{tr(brand.origin)}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {brand.machineModels.map((model) => (
                  <Link
                    key={model.id}
                    href={`/loja?marca=${brand.slug}&modelo=${model.id}`}
                    className="rounded border border-ink-200 px-2.5 py-1.5 text-xs font-medium text-ink-700 hover:border-brand-500 hover:text-brand-600"
                  >
                    {model.name}
                    <span className="text-ink-400"> · {tr(EQUIPMENT_TYPE_LABELS[model.type])}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
