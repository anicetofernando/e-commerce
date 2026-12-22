import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { getCategories, getSiteSettings } from "@/lib/data";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from "@/components/layout/social-icons";
import { NewsletterForm } from "@/components/layout/newsletter-form";

export async function Footer() {
  const [categories, settings] = await Promise.all([getCategories(), getSiteSettings()]);

  const ft = settings.pagesContent.footer;
  const socials = [
    { label: "Facebook", href: settings.facebookUrl, Icon: FacebookIcon },
    { label: "Instagram", href: settings.instagramUrl, Icon: InstagramIcon },
    { label: "LinkedIn", href: settings.linkedinUrl, Icon: LinkedinIcon },
    { label: "YouTube", href: settings.youtubeUrl, Icon: YoutubeIcon },
  ].filter((s) => s.href);

  return (
    <footer className="bg-ink-50 text-ink-600">
      <Container className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2 lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">{settings.footerAbout}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex items-center gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-500 ring-1 ring-ink-200 transition-colors hover:bg-brand-600 hover:text-white hover:ring-brand-600"
                >
                  <s.Icon size={16} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold tracking-wide text-ink-900 uppercase">{ft.institutionalTitle}</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/sobre" className="hover:text-brand-600">Sobre Nós</Link></li>
            <li><Link href="/contacto" className="hover:text-brand-600">Contacto</Link></li>
            <li><Link href="/faq" className="hover:text-brand-600">Perguntas Frequentes</Link></li>
            <li><Link href="/termos-condicoes" className="hover:text-brand-600">Termos e Condições</Link></li>
            <li><Link href="/politica-privacidade" className="hover:text-brand-600">Política de Privacidade</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold tracking-wide text-ink-900 uppercase">{ft.categoriesTitle}</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/loja?categoria=${c.slug}`} className="hover:text-brand-600">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold tracking-wide text-ink-900 uppercase">{ft.contactsTitle}</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-brand-500" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone size={16} className="shrink-0 text-brand-500" />
              <a href={`tel:${settings.phonePrimary}`} className="hover:text-brand-600">{settings.phonePrimary}</a>
            </li>
            {settings.phoneSecondary && (
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-brand-500" />
                <a href={`tel:${settings.phoneSecondary}`} className="hover:text-brand-600">{settings.phoneSecondary}</a>
              </li>
            )}
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="shrink-0 text-brand-500" />
              <a href={`mailto:${settings.email}`} className="hover:text-brand-600">{settings.email}</a>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock size={16} className="mt-0.5 shrink-0 text-brand-500" />
              <span>{settings.hours}</span>
            </li>
          </ul>
        </div>

        <NewsletterForm title={ft.newsletterTitle} text={ft.newsletterText} />
      </Container>

      <div className="border-t border-ink-200">
        <Container className="flex flex-col items-center justify-center gap-2 py-5 text-center text-xs text-ink-500">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. Todos os direitos reservados. Desenvolvido por{" "}
            <a
              href="https://tonline.co.mz"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink-700 hover:text-brand-600"
            >
              Tonline
            </a>
          </p>
        </Container>
      </div>
    </footer>
  );
}
