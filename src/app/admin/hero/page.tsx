import type { Metadata } from "next";
import { getAdminHeroSlides } from "@/lib/admin-data";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { HeroSlideManager } from "@/components/admin/hero-slide-manager";

export const metadata: Metadata = { title: "Hero (Início) — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminHeroPage() {
  const slides = await getAdminHeroSlides();

  return (
    <div>
      <AdminPageHeader title="Hero (Início)" description="Slides em destaque no topo da página inicial." />
      {!slides.some((s) => s.isActive) && (
        <p className="mb-5 rounded-lg border border-ink-100 bg-white px-4 py-3 text-sm text-ink-600">
          Sem slides activos, o site passa as 4 imagens de reserva (peças, aluguer, transporte e manutenção). Quando activar o
          primeiro slide seu, passam só os seus: crie pelo menos dois para as imagens irem mudando.
        </p>
      )}
      <HeroSlideManager slides={slides} />
    </div>
  );
}
