import type { Metadata } from "next";
import { LegalPageView } from "@/components/legal/legal-page";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Política de Privacidade" };
export const dynamic = "force-dynamic";

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  return <LegalPageView page={settings.pagesContent.privacy} email={settings.email} company={settings.companyName} />;
}
