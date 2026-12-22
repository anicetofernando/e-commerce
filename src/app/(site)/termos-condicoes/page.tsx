import type { Metadata } from "next";
import { LegalPageView } from "@/components/legal/legal-page";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Termos e Condições" };
export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const settings = await getSiteSettings();
  return <LegalPageView page={settings.pagesContent.terms} email={settings.email} company={settings.companyName} />;
}
