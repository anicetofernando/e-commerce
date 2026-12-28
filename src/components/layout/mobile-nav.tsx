"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ChevronDown, Phone, ArrowRight, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Activity } from "@/components/home/activities";
import type { CategoryNavData } from "@/lib/types";
import { useT } from "@/components/i18n";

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
  const tr = useT();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>("categorias");
  const close = () => setOpen(false);

  const group = (key: string, label: string, children: React.ReactNode, icon?: React.ReactNode) => (
    <div className="border-b border-ink-100">
      <button
        type="button"
        onClick={() => setSection((s) => (s === key ? null : key))}
        className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-bold text-ink-900"
        aria-expanded={section === key}
      >
        <span className="flex items-center gap-2.5">
          {icon}
          {tr(label)}
        </span>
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
      {tr(label)}
    </Link>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-700 hover:bg-ink-100 lg:hidden"
        aria-label={tr("Abrir menu")}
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
            <span className="text-lg font-bold text-ink-900">{tr("Menu")}</span>
            <button onClick={close} className="flex h-9 w-9 items-center justify-center rounded-md text-ink-500 hover:bg-ink-100" aria-label={tr("Fechar menu")}>
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto">
            <Link href={homeHref} onClick={close} className="block border-b border-ink-100 px-5 py-3.5 text-sm font-bold text-ink-900">
              {tr("Início")}
            </Link>
            {group(
              "categorias",
              "Categorias",
              [
                item("/loja", "Todas as peças"),
                ...categories.map((c) => item(`/loja?categoria=${c.slug}`, c.name)),
                item("/marcas", "Encontrar por máquina"),
              ],
              <LayoutGrid size={18} className="text-brand-600" aria-hidden />,
            )}
            {group(
              "servicos",
              "Serviços",
              activities.map((a) => item(a.href, a.title)),
            )}
            <Link href="/galeria" onClick={close} className="block border-b border-ink-100 px-5 py-3.5 text-sm font-bold text-ink-900">
              {tr("Galeria")}
            </Link>
            <Link href="/sobre" onClick={close} className="block border-b border-ink-100 px-5 py-3.5 text-sm font-bold text-ink-900">
              {tr("Sobre Nós")}
            </Link>
            <Link href="/contacto" onClick={close} className="block border-b border-ink-100 px-5 py-3.5 text-sm font-bold text-ink-900">
              {tr("Contacto")}
            </Link>
          </nav>

          <div className="space-y-2 border-t border-ink-100 p-4">
            <Link href="/cotacao" onClick={close} className="flex items-center justify-center gap-2 rounded-md bg-brand-600 px-4 py-3 text-sm font-bold text-white">
              {tr("Pedir Cotação ")}<ArrowRight size={16} />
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
