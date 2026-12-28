"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileQuestion,
  LayoutDashboard,
  Package,
  LayoutGrid,
  Wrench,
  ShoppingCart,
  Users,
  Newspaper,
  Star,
  Mail,
  Settings,
  Palette,
  ShieldCheck,
  ExternalLink,
  GalleryHorizontal,
  LayoutTemplate,
  FileText,
  Megaphone,
  MessagesSquare,
  Truck,
  BookOpen,
  Handshake,
  ClipboardList,
  Calculator,
  Ticket,
  Send,
  Images,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: null,
    items: [
      { href: "/admin", label: "Painel", icon: LayoutDashboard, exact: true },
      { href: "/admin/guia", label: "Guia do Painel", icon: BookOpen },
    ],
  },
  {
    label: "Catálogo",
    items: [
      { href: "/admin/produtos", label: "Produtos", icon: Package },
      { href: "/admin/categorias", label: "Categorias", icon: LayoutGrid },
      { href: "/admin/marcas", label: "Marcas e Modelos", icon: Wrench },
      { href: "/admin/precos", label: "Tabela de Preços", icon: Calculator },
    ],
  },
  {
    label: "Vendas",
    items: [
      { href: "/admin/cotacoes", label: "Pedidos de Cotação", icon: FileQuestion, countKey: "quotes" as const },
      { href: "/admin/encomendas", label: "Encomendas", icon: ShoppingCart },
      { href: "/admin/conversas", label: "Conversas com Clientes", icon: MessagesSquare, countKey: "chats" as const },
      { href: "/admin/clientes", label: "Clientes", icon: Users },
      { href: "/admin/avaliacoes", label: "Avaliações", icon: Star, countKey: "reviews" as const },
      { href: "/admin/cupoes", label: "Cupões de Desconto", icon: Ticket },
    ],
  },
  {
    label: "Conteúdo",
    items: [
      { href: "/admin/pagina-inicial", label: "Página Inicial", icon: LayoutTemplate },
      { href: "/admin/hero", label: "Hero (Início)", icon: GalleryHorizontal },
      { href: "/admin/paginas", label: "Páginas", icon: FileText },
      { href: "/admin/servicos", label: "Serviços e Máquinas", icon: Truck },
      { href: "/admin/promocoes", label: "Promoções", icon: Megaphone },
      { href: "/admin/parceiros", label: "Clientes no Início", icon: Handshake },
      { href: "/admin/galeria", label: "Galeria", icon: Images },
      { href: "/admin/blog", label: "Notícias", icon: Newspaper },
      { href: "/admin/newsletter", label: "Newsletter", icon: Send },
    ],
  },
  {
    label: "Sistema",
    items: [
      { href: "/admin/questionario", label: "Consulta ao Cliente", icon: ClipboardList },
      { href: "/admin/mensagens", label: "Formulário de Contacto", icon: Mail, countKey: "messages" as const },
      { href: "/admin/definicoes", label: "Definições", icon: Settings },
      { href: "/admin/cores", label: "Cores do Site", icon: Palette },
      { href: "/admin/administradores", label: "Administradores", icon: ShieldCheck },
    ],
  },
];

export function AdminSidebar({ counts }: { counts: { messages: number; reviews: number; quotes: number; chats: number } }) {
  const pathname = usePathname();

  // Below lg the menu is a drawer, opened by the button on the top bar.
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Abrir menu"
      aria-expanded={open}
      className="fixed top-3 left-3 z-30 flex h-10 w-10 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100 lg:hidden"
    >
      <Menu size={22} />
    </button>
    {open && <div onClick={close} aria-hidden="true" className="fixed inset-0 z-40 bg-ink-950/50 lg:hidden" />}
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] shrink-0 flex-col border-r border-ink-100 bg-white transition-[translate,visibility] duration-200 lg:static lg:visible lg:h-full lg:w-64 lg:translate-x-0",
        open ? "translate-x-0" : "invisible -translate-x-full",
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink-100 px-5">
        <Link href="/admin" className="text-lg font-black tracking-tight text-ink-900">
          Albimaq <span className="text-brand-600">Admin</span>
        </Link>
        <button type="button" onClick={close} aria-label="Fechar menu" className="flex h-10 w-10 items-center justify-center rounded-md text-ink-600 hover:bg-ink-100 lg:hidden">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto p-3">
        {NAV_GROUPS.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="mb-1 px-3 text-[11px] font-bold tracking-wide text-ink-400 uppercase">{group.label}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = "exact" in item && item.exact ? pathname === item.href : pathname.startsWith(item.href);
                const badge = "countKey" in item && item.countKey ? counts[item.countKey] : 0;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      active ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon size={17} />
                      {item.label}
                    </span>
                    {badge > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-ink-100 p-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium text-ink-600 hover:bg-ink-50 hover:text-ink-900"
        >
          <ExternalLink size={17} />
          Voltar ao Site
        </Link>
      </div>
    </aside>
    </>
  );
}
