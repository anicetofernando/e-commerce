import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { ContactDetails } from "@/components/contact/contact-details";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { ContactForm } from "@/components/contact/contact-form";
import { getSiteSettings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Contacto") };
}
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const tr = await getT();
  const settings = await getSiteSettings();
  const c = settings.pagesContent.contact;

  return (
    <div>
      <PageHeader title={tr(c.title)} intro={tr(c.intro)} />

      <Container className="grid gap-10 py-14 lg:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-ink-100 bg-white p-6">
          <h2 className="mb-5 text-lg font-bold text-ink-900">{tr(c.formTitle)}</h2>
          <ContactForm />
        </div>

        <div className="space-y-5">
          <div className="rounded-lg border border-ink-100 bg-white p-6">
            <h2 className="mb-4 text-lg font-bold text-ink-900">{tr(c.infoTitle)}</h2>
            <ContactDetails />
          </div>

          <a
            href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg border border-ink-100 bg-white p-5 text-ink-900 hover:border-ink-300"
          >
            <MessageCircle size={22} className="shrink-0 text-[#128c4a]" />
            <div>
              <p className="text-sm font-bold">{tr(c.whatsappTitle)}</p>
              <p className="text-xs text-ink-500">{tr(c.whatsappText)}</p>
            </div>
          </a>
        </div>
      </Container>
    </div>
  );
}
