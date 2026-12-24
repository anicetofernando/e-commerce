"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ChevronDown, Phone, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACTIVITY_ICONS, type Activity } from "@/components/home/activities";
import type { CategoryNavData } from "@/lib/types";

export function MobileNav({
  categories,
  activities,
  phonePrimary,
  homeHref = "/",
}: {
  categories: CategoryNavData[];
  activities: Activity[];
  phonePrimary: string;
  homeHref?: string;
}) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>("servicos");
  const close = () => setOpen(false);

  const group = (key: string, label: string, children: React.ReactNode) => (
    <div className="border-b border-ink-100">
      <button
        type="button"
        onClick={() => setSection((s) => (s === key ? null : key))}
        className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-bold text-ink-900"
        aria-expanded={section === key}
      >
        {label}
        <ChevronDown size={16} className={cn("text-ink-400 transition-transform duration-300", section === key && "rotate-180")} />
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300",
          section === key ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-3">{children}</div>
        </div>
      </div>
    </div>
  );

  const item = (href: string, label: string) => (
    <Link key={href} href={href} onClick={close} className="block px-5 py-2 text-sm text-ink-600 hover:text-brand-600">
      {label}
    </Link>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100 lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu size={22} />
      </button>

      <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible delay-300")} aria-hidden={!open}>
        <div
          onClick={close}
          className={cn("absolute inset-0 bg-ink-950/60 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <aside
          className={cn(
            "absolute top-0 left-0 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <span className="text-lg font-bold text-ink-900">Menu</span>
            <button onClick={close} className="flex h-9 w-9 items-center justify-center rounded-md text-ink-500 hover:bg-ink-100" aria-label="Fechar menu">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto">
            <Link href={homeHref} onClick={close} className="block border-b border-ink-100 px-5 py-3.5 text-sm font-bold text-ink-900">
              Início
            </Link>
            {group(
              "servicos",
              "Serviços",
              activities.map((a) => {
                const Icon = ACTIVITY_ICONS[a.key];
                return (
                <Link key={a.key} href={a.href} onClick={close} className="flex items-center gap-3 px-5 py-2 text-sm text-ink-700 hover:text-brand-600">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Icon size={16} />
                  </span>
                  {a.title}
                </Link>
                );
              }),
            )}
            {group("pecas", "Peças", [
              item("/loja", "Todas as peças"),
              item("/marcas", "Encontrar por máquina"),
              item("/loja?condicao=NOVO", "Peças novas"),
              item("/loja?condicao=RECONDICIONADO", "Peças recondicionadas"),
              item("/loja?condicao=USADO", "Peças usadas"),
              ...categories.map((c) => item(`/loja?categoria=${c.slug}`, c.name)),
            ])}
            {group("empresa", "Empresa", [
              item("/sobre", "Sobre Nós"),
              item("/#clientes", "Clientes e Parceiros"),
              item("/blog", "Notícias"),
              item("/faq", "Perguntas Frequentes"),
            ])}
            <Link href="/marcas" onClick={close} className="block border-b border-ink-100 px-5 py-3.5 text-sm font-bold text-ink-900">
              Marcas
            </Link>
            <Link href="/contacto" onClick={close} className="block border-b border-ink-100 px-5 py-3.5 text-sm font-bold text-ink-900">
              Contacto
            </Link>
          </nav>

          <div className="space-y-2 border-t border-ink-100 p-4">
            <Link href="/cotacao" onClick={close} className="flex items-center justify-center gap-2 rounded-md bg-brand-600 px-4 py-3 text-sm font-bold text-white">
              Pedir Cotação <ArrowRight size={16} />
            </Link>
            <a href={`tel:${phonePrimary}`} className="flex items-center justify-center gap-2 rounded-md border border-ink-200 px-4 py-3 text-sm font-semibold text-ink-700">
              <Phone size={16} /> {phonePrimary}
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
