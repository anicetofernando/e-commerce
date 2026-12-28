import type { Metadata } from "next";
import { getPricingDoc } from "@/lib/admin-data";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PricingTableEditor } from "@/components/admin/pricing-table-editor";
import "./pricing.css";

export const metadata: Metadata = { title: "Tabela de Preços — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPricingPage() {
  return (
    <div>
      <AdminPageHeader
        title="Tabela de Preços"
        description="Aluguer de equipamentos e mão-de-obra, em português e inglês. Os totais fazem-se sozinhos e, quando a folha enche, as linhas passam para a página seguinte."
      />
      <PricingTableEditor initial={await getPricingDoc()} />
    </div>
  );
}
