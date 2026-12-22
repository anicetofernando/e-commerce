import Link from "next/link";
import { User, Heart, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { getCategories, getSiteSettings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { CONTACT_INFO } from "@/lib/constants";
import { Container } from "@/components/ui/container";
import { CartButton } from "@/components/layout/cart-button";
import { HeaderSearch } from "@/components/layout/header-search";
import { Logo } from "@/components/layout/logo";
import { HeaderShell } from "@/components/novo/header-shell";
import { MainNav } from "@/components/novo/main-nav";
import { MobileNav } from "@/components/novo/mobile-nav";
import { whatsappLink } from "@/components/novo/whatsapp";

/** Header for the new home test page: company + shop menu, shrinking on scroll. */
export async function HeaderNovo({ homeHref = "/" }: { homeHref?: string }) {
  const [categories, user, settings] = await Promise.all([getCategories(), getCurrentUser(), getSiteSettings()]);

  const topBar = (
    <div className="border-b border-ink-800 bg-ink-900 text-white/75">
      <Container className="flex h-9 items-center justify-between text-xs">
        <div className="flex items-center gap-5">
          <a href={`tel:${settings.phonePrimary}`} className="flex items-center gap-1.5 hover:text-white">
            <Phone size={13} /> {settings.phonePrimary}
          </a>
          <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-white">
            <Mail size={13} /> {settings.email}
          </a>
          <span className="flex items-center gap-1.5">
            <Clock size={13} /> {CONTACT_INFO.hours}
          </span>
        </div>
        <div className="flex items-center gap-5">
          <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[#4ade80] hover:text-white">
            <MessageCircle size={13} /> WhatsApp
          </a>
          <Link href="/conta/pedidos" className="hover:text-white">Rastrear Encomenda</Link>
        </div>
      </Container>
    </div>
  );

  return (
    <HeaderShell topBar={topBar}>
      <Container className="flex h-[72px] items-center gap-4 lg:gap-8">
        <MobileNav categories={categories} phonePrimary={settings.phonePrimary} homeHref={homeHref} />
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
          <Link href="/conta/favoritos" className="hidden h-10 w-10 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100 sm:flex" aria-label="Favoritos">
            <Heart size={22} />
          </Link>
          {!settings.quoteOnlyMode && <CartButton />}
        </div>
      </Container>

      <HeaderSearch variant="mobile" />

      <div className="hidden bg-brand-600 lg:block">
        <Container>
          <MainNav categories={categories} homeHref={homeHref} />
        </Container>
      </div>
    </HeaderShell>
  );
}
