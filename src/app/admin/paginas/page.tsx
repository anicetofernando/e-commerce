import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PagesContentForm } from "@/components/admin/pages-content-form";

export const metadata: Metadata = { title: "Páginas — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPagesContentPage() {
  const { pagesContent } = await getSiteSettings();
  return (
    <div>
      <AdminPageHeader title="Páginas" description="Textos e imagens das páginas Sobre Nós, Serviços, Perguntas Frequentes, Contacto, Termos e Privacidade, e títulos do rodapé." />
      <PagesContentForm content={pagesContent} />
    </div>
  );
}
