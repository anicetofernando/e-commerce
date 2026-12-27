import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ServicesContentForm } from "@/components/admin/services-content-form";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Serviços e Máquinas — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const { servicesContent } = await getSiteSettings();
  return (
    <div>
      <AdminPageHeader title="Serviços e Máquinas" description="Máquinas para alugar, equipamento de transporte, serviços da oficina e fotos das peças." />
      <ServicesContentForm content={servicesContent} />
    </div>
  );
}
