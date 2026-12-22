import Link from "next/link";
import { User, Heart, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { Container } from "@/components/ui/container";
import { CartButton } from "@/components/layout/cart-button";
import { HeaderSearch } from "@/components/layout/header-search";
import { Logo } from "@/components/layout/logo";
import { HeaderShell } from "@/components/layout/header-shell";
import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { whatsappLink } from "@/components/layout/whatsapp";
import { buildActivities } from "@/components/home/activities";

export async function Header() {
  const [categories, user, settings] = await Promise.all([getCategories(), getCurrentUser(), getSiteSettings()]);

  const activities = buildActivities(settings.homeContent);

  // Same light grey as the footer, so the page is framed top and bottom.
  const topBar = (
    <div className="border-b border-ink-100 bg-ink-50 text-ink-600">
      <Container className="flex h-9 items-center justify-between text-xs">
        <div className="flex items-center gap-5">
          <a href={`tel:${settings.phonePrimary}`} className="flex items-center gap-1.5 hover:text-brand-700">
            <Phone size={13} className="text-brand-600" /> {settings.phonePrimary}
          </a>
          <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-brand-700">
            <Mail size={13} className="text-brand-600" /> {settings.email}
          </a>
          <span className="hidden items-center gap-1.5 xl:flex">
            <Clock size={13} className="text-brand-600" /> {settings.hours}
          </span>
        </div>
        <div className="flex items-center gap-5">
          <a
            href={whatsappLink(settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 font-semibold text-[#128c4a] hover:text-[#0b6b37]"
          >
            <MessageCircle size={13} /> WhatsApp
          </a>
          <Link href="/sobre" className="hover:text-brand-700">Sobre Nós</Link>
          <Link href="/contacto" className="hover:text-brand-700">Contacto</Link>
          <Link href="/conta/pedidos" className="hover:text-brand-700">Rastrear Encomenda</Link>
        </div>
      </Container>
    </div>
  );

  return (
    <HeaderShell topBar={topBar}>
      <Container className="flex h-20 items-center gap-4 lg:gap-8">
        <MobileNav categories={categories} activities={activities} phonePrimary={settings.phonePrimary} />
        <Logo />
        <HeaderSearch variant="desktop" />
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Link
            href={user ? "/conta" : "/entrar"}
            className="flex h-10 items-center gap-2 rounded-md px-2 text-sm font-medium text-ink-700 hover:bg-ink-100 sm:px-3"
            aria-label="Conta"
          >
            <User size={20} />
            <span className="hidden sm:inline">{user ? `Olá, ${user.name.split(" ")[0]}` : "Entrar"}</span>
          </Link>
          <Link
            href="/conta/favoritos"
            className="hidden h-10 w-10 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100 sm:flex"
            aria-label="Favoritos"
          >
            <Heart size={22} />
          </Link>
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
