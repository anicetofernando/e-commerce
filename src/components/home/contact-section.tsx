import { Container } from "@/components/ui/container";
import { ContactDetails } from "@/components/contact/contact-details";
import { ContactForm } from "@/components/contact/contact-form";
import { getSiteSettings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

/** Contact block of the home page: same texts and form as the contact page. */
export async function ContactSection() {
  const tr = await getT();
  const c = (await getSiteSettings()).pagesContent.contact;

  return (
    <section id="contacto" className="scroll-mt-40 py-14 sm:py-16">
      <Container className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h2 className="text-2xl font-bold text-ink-900 sm:text-3xl">{tr(c.title)}</h2>
          <p className="mt-3 mb-8 leading-relaxed text-ink-600">{tr(c.intro)}</p>
          <ContactDetails />
        </div>
        <div className="rounded-lg border border-ink-100 p-5 sm:p-6">
          <h3 className="mb-5 text-lg font-bold text-ink-900">{tr(c.formTitle)}</h3>
          <ContactForm />
        </div>
      </Container>
    </section>
  );
}
