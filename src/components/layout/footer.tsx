import Link from "next/link";
import { getCategories, getSiteSettings } from "@/lib/data";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from "@/components/layout/social-icons";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { CookieSettingsLink } from "@/components/consent/cookie-notice";
import { getT } from "@/lib/i18n/server";

const COMPANY_LINKS = [
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/servicos", label: "Serviços" },
  { href: "/galeria", label: "Galeria" },
  { href: "/sobre#perguntas", label: "Perguntas Frequentes" },
  { href: "/contacto", label: "Contacto" },
];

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
  const heading = "text-sm font-bold text-ink-900";

  return (
    <footer className="border-t border-ink-100 bg-ink-50 text-sm text-ink-600">
      <Container className="grid grid-cols-2 gap-x-8 gap-y-10 py-12 lg:grid-cols-[1.5fr_1fr_1.4fr_1.5fr]">
        <div className="col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs leading-relaxed">{tr(settings.footerAbout)}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex items-center gap-4">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tr(s.label)}
                  className="text-ink-500 hover:text-brand-600"
                >
                  <s.Icon size={20} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className={heading}>{tr(ft.institutionalTitle)}</h3>
          <ul className="mt-4 space-y-2.5">
            {COMPANY_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brand-600">{tr(l.label)}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={heading}>{tr(ft.categoriesTitle)}</h3>
          <ul className="mt-4 space-y-2.5">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/loja?categoria=${c.slug}`} className="hover:text-brand-600">{tr(c.name)}</Link>
              </li>
            ))}
            <li>
              <Link href="/loja" className="font-semibold text-brand-600 hover:text-brand-700">{tr("Ver todas")}</Link>
            </li>
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h3 className={heading}>{tr(ft.contactsTitle)}</h3>
          <address className="mt-4 space-y-2.5 not-italic">
            <p className="leading-relaxed">{settings.address}</p>
            <p>
              {phones.map((p) => (
                <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="block py-0.5 font-semibold text-ink-900 hover:text-brand-600">
                  {p}
                </a>
              ))}
            </p>
            <p>
              <a href={`mailto:${settings.email}`} className="hover:text-brand-600">{settings.email}</a>
            </p>
            <p className="leading-relaxed">{tr(settings.hours)}</p>
          </address>
        </div>
      </Container>

      <Container>
        <NewsletterForm title={ft.newsletterTitle} text={ft.newsletterText} />
      </Container>

      <Container className="flex flex-col gap-3 py-5 text-xs text-ink-500 md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {settings.companyName}{tr(". Todos os direitos reservados. Desenvolvido por")}{" "}
          <a href="https://tonline.co.mz" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-700 hover:text-brand-600">
            {tr("Tonline")}
          </a>
        </p>
        <p className="flex flex-wrap gap-x-5 gap-y-2 sm:pr-16 xl:pr-0">
          <Link href="/termos-condicoes" className="hover:text-brand-600">{tr("Termos e Condições")}</Link>
          <Link href="/politica-privacidade" className="hover:text-brand-600">{tr("Política de Privacidade")}</Link>
          <CookieSettingsLink className="hover:text-brand-600" />
        </p>
      </Container>
    </footer>
  );
}
