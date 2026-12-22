import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { HomeContentForm } from "@/components/admin/home-content-form";

export const metadata: Metadata = { title: "Página Inicial — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminHomeContentPage() {
  const { homeContent } = await getSiteSettings();
  return (
    <div>
      <AdminPageHeader
        title="Página Inicial"
        description="Textos e imagens dos blocos da página inicial e dos cartões do menu Serviços."
      />
      <HomeContentForm content={homeContent} />
    </div>
  );
}
