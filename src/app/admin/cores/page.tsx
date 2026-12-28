import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SiteColorsForm } from "@/components/admin/site-colors-form";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Cores do Site — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminColorsPage() {
  const { theme } = await getSiteSettings();
  return (
    <div>
      <AdminPageHeader title="Cores do Site" description="Mudam no site, no painel e nos emails. As fotografias e o logótipo ficam iguais." />
      <SiteColorsForm theme={theme} />
    </div>
  );
}
