import Link from "next/link";
import { User, Heart, Phone, Mail, Clock } from "lucide-react";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { Container } from "@/components/ui/container";
import { CartButton } from "@/components/layout/cart-button";
import { HeaderSearch } from "@/components/layout/header-search";
import { Logo } from "@/components/layout/logo";
import { HeaderShell } from "@/components/layout/header-shell";
import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { LanguageSwitch } from "@/components/i18n";
import { WhatsAppIcon } from "@/components/layout/social-icons";
import { whatsappLink } from "@/components/layout/whatsapp";
import { buildActivities } from "@/components/home/activities";
import { getT } from "@/lib/i18n/server";

export async function Header() {
  const tr = await getT();
  const [categories, user, settings] = await Promise.all([getCategories(), getCurrentUser(), getSiteSettings()]);

  const activities = buildActivities(settings.homeContent);

  // Same dark blue as the service bands.
  const topBar = (
    <div className="bg-ink-950 text-white/80">
      <Container className="flex h-9 items-center justify-between text-xs">
        <div className="flex items-center gap-5">
          <a href={`tel:${settings.phonePrimary}`} className="flex items-center gap-1.5 hover:text-white">
            <Phone size={13} className="text-brand-500" /> {settings.phonePrimary}
          </a>
          <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-white">
            <Mail size={13} className="text-brand-500" /> {settings.email}
          </a>
          <span className="hidden items-center gap-1.5 xl:flex">
            <Clock size={13} className="text-brand-500" /> {tr(settings.hours)}
          </span>
        </div>
        <div className="flex items-center gap-5">
          <a
            href={whatsappLink(settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            title={`WhatsApp ${settings.whatsapp}`}
            className="flex h-9 items-center px-1 hover:text-white"
          >
            <WhatsAppIcon size={17} />
          </a>
          {!settings.quoteOnlyMode && user?.role !== "ADMIN" && (
            <Link href="/conta/pedidos" className="hover:text-white">{tr("Rastrear Encomenda")}</Link>
          )}
          <LanguageSwitch dark className="h-4" />
        </div>
      </Container>
    </div>
  );

  return (
    <HeaderShell topBar={topBar}>
      <Container className="flex h-20 items-center gap-1 min-[360px]:gap-2 sm:gap-4 lg:gap-8">
        <MobileNav categories={categories} activities={activities} phonePrimary={settings.phonePrimary} />
        <Logo />
        <HeaderSearch variant="desktop" />
        <div className="ml-auto flex shrink-0 items-center sm:gap-1 lg:ml-0">
          <LanguageSwitch className="h-10 text-sm lg:hidden" />
          <Link
            href={!user ? "/entrar" : user.role === "ADMIN" ? "/admin" : "/conta"}
            className="flex h-10 items-center gap-2 rounded-md px-1 text-sm font-medium text-ink-700 hover:bg-ink-100 min-[360px]:px-2 sm:px-3"
            aria-label={user?.role === "ADMIN" ? "Painel de administração" : tr("Conta")}
          >
            <User size={20} />
            <span className="hidden sm:inline">{user ? `${tr("Olá")}, ${user.name.split(" ")[0]}` : tr("Entrar")}</span>
          </Link>
          {user?.role !== "ADMIN" && (
            <Link
              href="/conta/favoritos"
              className="hidden h-10 w-10 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100 sm:flex"
              aria-label={tr("Favoritos")}
            >
              <Heart size={22} />
            </Link>
          )}
          {!settings.quoteOnlyMode && <CartButton />}
        </div>
      </Container>

      <HeaderSearch variant="mobile" />

      <div className="hidden bg-brand-600 lg:block">
        <Container>
          <MainNav categories={categories} activities={activities} />
        </Container>
      </div>
    </HeaderShell>
  );
}
