"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useT } from "@/components/i18n";
import { usePathname } from "next/navigation";
import { LayoutGrid, Package, MapPin, Heart, UserCircle, LogOut, FileQuestion, MessagesSquare } from "lucide-react";
import { logout } from "@/actions/auth";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/conta", label: "Visão Geral", icon: LayoutGrid },
  { href: "/conta/pedidos", label: "Os Meus Pedidos", icon: Package },
  { href: "/conta/cotacoes", label: "As Minhas Cotações", icon: FileQuestion },
  { href: "/conta/mensagens", label: "Mensagens", icon: MessagesSquare },
  { href: "/conta/enderecos", label: "Endereços", icon: MapPin },
  { href: "/conta/favoritos", label: "Favoritos", icon: Heart },
  { href: "/conta/perfil", label: "Perfil", icon: UserCircle },
];

export type AccountCounts = { cotacoes: number; mensagens: number };

/** `orders` is off while the shop only gives quotations and the customer never bought. */
export function AccountNav({ orders, unread }: { orders: boolean; unread: AccountCounts }) {
  const tr = useT();
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);

  // On a phone the menu is one line that slides: bring the current page into view.
  useEffect(() => {
    const line = nav.current;
    const current = line?.querySelector<HTMLElement>('[aria-current="page"]');
    if (line && current) line.scrollLeft = current.offsetLeft - (line.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav
      ref={nav}
      aria-label={tr("A Minha Conta")}
      className="relative flex min-w-0 gap-1 overflow-x-auto rounded-lg border border-ink-100 bg-white p-1.5 [scrollbar-width:none] lg:grid lg:p-3 [&::-webkit-scrollbar]:hidden"
    >
      {LINKS.filter((l) => orders || l.href !== "/conta/pedidos").map((link) => {
        const badge = link.href === "/conta/cotacoes" ? unread.cotacoes : link.href === "/conta/mensagens" ? unread.mensagens : 0;
        const active = pathname === link.href || (link.href !== "/conta" && pathname.startsWith(`${link.href}/`));
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap lg:gap-2.5",
              active ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-50",
            )}
          >
            <Icon size={17} />
            <span className="flex-1">{tr(link.label)}</span>
            {badge > 0 && <span className="min-w-5 rounded-full bg-brand-600 px-1.5 text-center text-xs leading-5 font-bold text-white">{badge}</span>}
          </Link>
        );
      })}
      <form action={logout} className="shrink-0">
        <button
          type="submit"
          className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap text-red-600 hover:bg-red-50 lg:gap-2.5"
        >
          <LogOut size={17} />
          {tr("Terminar Sessão")}
        </button>
      </form>
    </nav>
  );
}
