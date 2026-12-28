"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, ChevronDown, Phone, ArrowRight, LayoutGrid, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Activity } from "@/components/home/activities";
import type { CategoryNavData } from "@/lib/types";
import { useT } from "@/components/i18n";
import { CONDITION_LINKS } from "@/components/layout/main-nav";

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
        <div className="overflow-hidden" inert={section !== key}>
          <div className="pb-3">{children}</div>
        </div>
      </div>
    </div>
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
              <>
                <div className="flex flex-wrap items-center gap-2 px-5 pt-1 pb-3">
                  <span className="text-xs font-medium text-ink-500">{tr("Estado:")}</span>
                  {CONDITION_LINKS.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={close}
                      className="flex h-9 items-center rounded border border-ink-200 px-2.5 text-xs font-medium text-ink-700"
                    >
                      {tr(l.label)}
                    </Link>
                  ))}
                </div>
                <ul>
                  {categories.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/loja?categoria=${c.slug}`}
                        onClick={close}
                        className="flex items-center gap-3 px-5 py-2 text-sm font-medium text-ink-700 active:bg-brand-50"
                      >
                        <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-ink-50">
                          {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="40px" className="object-cover" />}
                        </span>
                        <span className="min-w-0 leading-tight">
                          {tr(c.name)}
                          <span className="block text-xs font-normal text-ink-500">{c.productCount}{tr(" peças")}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2 px-5 pt-3">
                  <Link href="/marcas" onClick={close} className="flex h-11 flex-auto items-center justify-center gap-1.5 rounded-md bg-brand-600 px-2 text-[13px] font-semibold whitespace-nowrap text-white">
                    <Search size={15} className="max-[379px]:hidden" aria-hidden />{tr(" Encontrar por máquina")}
                  </Link>
                  <Link href="/loja" onClick={close} className="flex h-11 flex-auto items-center justify-center rounded-md border border-ink-200 px-2 text-[13px] font-semibold whitespace-nowrap text-ink-900">
                    {tr("Ver todas as peças")}
                  </Link>
                </div>
              </>,
              <LayoutGrid size={18} className="text-brand-600" aria-hidden />,
            )}
            {group(
              "servicos",
              "Serviços",
              <ul>
                {activities.map((a) => (
                  <li key={a.key}>
                    <Link href={a.href} onClick={close} className="flex items-center gap-3 px-5 py-2 active:bg-brand-50">
                      <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-white">
                        <Image src={a.image} alt="" fill sizes="96px" className="object-contain" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-ink-900">{tr(a.title)}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">{tr(a.description)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>,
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
