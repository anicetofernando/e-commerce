import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { BrandDirectory } from "@/components/catalog/brand-directory";
import { Button } from "@/components/ui/button";
import { MachineFinder } from "@/components/home/machine-finder";
import { getBrandDirectory } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Encontrar Peças por Máquina") };
}
export const dynamic = "force-dynamic";

export default async function MarcasPage() {
  const tr = await getT();
  const brands = await getBrandDirectory();

  return (
    <div>
      <PageHeader title={tr("Peças por máquina")} intro={tr("Escolha a marca e o modelo do equipamento para ver as peças compatíveis.")}>
        <div className="mt-6">
          <MachineFinder brands={brands.map((b) => ({ ...b, machineModels: b.models }))} />
        </div>
      </PageHeader>

      <Container className="py-10 sm:py-12">
        <BrandDirectory brands={brands} />
        <div className="mt-8 flex flex-col gap-4 rounded-lg bg-ink-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink-700">{tr("A sua marca ou modelo não está na lista? Envie-nos os dados da máquina e procuramos a peça.")}</p>
          <Button href="/cotacao?tipo=venda" className="shrink-0">{tr("Pedir Cotação")}</Button>
        </div>
      </Container>
    </div>
  );
}
