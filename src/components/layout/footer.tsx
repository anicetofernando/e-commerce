import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, Clock, Mail, MapPin, Phone } from "lucide-react";
import { getCategories, getSiteSettings } from "@/lib/data";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { FacebookIcon, InstagramIcon, LinkedinIcon, WhatsAppIcon, YoutubeIcon } from "@/components/layout/social-icons";
import { mapLink, whatsappLink } from "@/components/layout/whatsapp";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { CookieSettingsLink } from "@/components/consent/cookie-notice";
import { getT } from "@/lib/i18n/server";

const COMPANY_LINKS = [
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/servicos", label: "Serviços" },
  { href: "/galeria", label: "Galeria" },
  { href: "/sobre#perguntas", label: "Perguntas Frequentes" },
  { href: "/contacto", label: "Contacto" },
  { href: "/cotacao", label: "Pedir Cotação" },
];

/** A list of links: a column from tablets up, a line that opens on phones. */
function LinkGroup({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  const list = <ul className="space-y-1 sm:space-y-2.5 [&_a]:block [&_a]:py-1.5 sm:[&_a]:py-0">{children}</ul>;
  return (
    <div className={className}>
      <details className="group border-b border-ink-200 sm:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown size={18} aria-hidden className="text-ink-400 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-4">{list}</div>
      </details>
      <div className="hidden sm:block">
        <h3 className="mb-4 font-bold text-ink-900">{title}</h3>
        {list}
      </div>
    </div>
  );
}

export async function Footer() {
  const tr = await getT();
  const [categories, settings] = await Promise.all([getCategories(), getSiteSettings()]);

  const ft = settings.pagesContent.footer;
  const socials = [
    { label: "Facebook", href: settings.facebookUrl, Icon: FacebookIcon },
    { label: "Instagram", href: settings.instagramUrl, Icon: InstagramIcon },
    { label: "LinkedIn", href: settings.linkedinUrl, Icon: LinkedinIcon },
    { label: "YouTube", href: settings.youtubeUrl, Icon: YoutubeIcon },
  ].filter((s) => s.href);

  const phones = [settings.phonePrimary, settings.phoneSecondary].filter(Boolean);
  // "Segunda a Sexta… · Sábado…": one line for each.
  const hours = tr(settings.hours).split("·").map((h) => h.trim()).filter(Boolean);
  const icon = "mt-0.5 shrink-0 text-brand-600";

  return (
    <footer className="border-t border-ink-100 bg-ink-50 text-sm text-ink-600">
      <Container className="grid gap-x-8 gap-y-8 py-10 sm:grid-cols-[1fr_1.1fr_1.6fr] sm:gap-y-10 sm:py-12 lg:grid-cols-[1.5fr_1fr_1.1fr_1.6fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="mt-4 leading-relaxed sm:max-w-xl lg:max-w-xs">{tr(settings.footerAbout)}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex items-center gap-4">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tr(s.label)}
                  className="-m-2 p-2 text-ink-500 hover:text-brand-600"
                >
                  <s.Icon size={20} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="order-3 sm:order-none sm:contents">
          <LinkGroup title={tr(ft.institutionalTitle)}>
            {COMPANY_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brand-600">{tr(l.label)}</Link>
              </li>
            ))}
          </LinkGroup>
          <LinkGroup title={tr(ft.categoriesTitle)}>
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/loja?categoria=${c.slug}`} className="hover:text-brand-600">{tr(c.name)}</Link>
              </li>
            ))}
            <li>
              <Link href="/loja" className="font-semibold text-brand-600 hover:text-brand-700">{tr("Ver todas")}</Link>
            </li>
          </LinkGroup>
        </div>

        <div>
          <h3 className="mb-3 font-bold text-ink-900 sm:mb-4">{tr(ft.contactsTitle)}</h3>
          <address className="space-y-3 not-italic">
            <p className="flex gap-3 leading-relaxed">
              <MapPin size={17} aria-hidden className={icon} />
              <span>
                {settings.address}{" "}
                <a href={mapLink(settings.address)} target="_blank" rel="noopener noreferrer" className="font-semibold whitespace-nowrap text-brand-600 hover:text-brand-700">
                  {tr("Ver no mapa")}
                </a>
              </span>
            </p>
            <div className="flex gap-3">
              <Phone size={17} aria-hidden className={icon} />
              <p className="flex flex-wrap gap-x-5 gap-y-1">
                {phones.map((p) => (
                  <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="font-semibold whitespace-nowrap text-ink-900 hover:text-brand-600">
                    {p}
                  </a>
                ))}
              </p>
            </div>
            {settings.whatsapp && (
              <p className="flex gap-3">
                <span className={icon}><WhatsAppIcon size={17} /></span>
                <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                  WhatsApp {settings.whatsapp}
                </a>
              </p>
            )}
            <p className="flex gap-3">
              <Mail size={17} aria-hidden className={icon} />
              <a href={`mailto:${settings.email}`} className="min-w-0 break-words hover:text-brand-600">{settings.email}</a>
            </p>
            <div className="flex gap-3">
              <Clock size={17} aria-hidden className={icon} />
              <p>
                {hours.map((h) => (
                  <span key={h} className="block leading-relaxed">{h}</span>
                ))}
              </p>
            </div>
          </address>
        </div>
      </Container>

      <Container>
        <NewsletterForm title={ft.newsletterTitle} text={ft.newsletterText} />
      </Container>

      <Container className="flex flex-col gap-3 pt-5 pb-24 text-xs text-ink-500 sm:pb-6 lg:flex-row lg:items-center lg:justify-between">
        <p>
          © {new Date().getFullYear()} {settings.companyName}{tr(". Todos os direitos reservados. Desenvolvido por")}{" "}
          <a href="https://tonline.co.mz" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-700 hover:text-brand-600">
            {tr("Tonline")}
          </a>
        </p>
        <p className="flex flex-wrap gap-x-5 gap-y-2 *:py-1 sm:pr-16 xl:pr-0">
          <Link href="/termos-condicoes" className="hover:text-brand-600">{tr("Termos e Condições")}</Link>
          <Link href="/politica-privacidade" className="hover:text-brand-600">{tr("Política de Privacidade")}</Link>
          <CookieSettingsLink className="hover:text-brand-600" />
        </p>
      </Container>
    </footer>
  );
}
