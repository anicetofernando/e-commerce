"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Activity } from "@/components/home/activities";
import type { CategoryNavData } from "@/lib/types";
import { useT } from "@/components/i18n";

type MenuKey = "empresa" | "servicos" | "pecas" | null;

const CONDITION_LINKS = [
  { href: "/loja?condicao=NOVO", label: "Novas" },
  { href: "/loja?condicao=RECONDICIONADO", label: "Recondicionadas" },
  { href: "/loja?condicao=USADO", label: "Usadas" },
];

const COMPANY_LINKS = [
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/faq", label: "Perguntas Frequentes" },
  { href: "/termos-condicoes", label: "Termos e Condições" },
];

export function MainNav({
  categories,
  activities,
  homeHref = "/",
}: {
  categories: CategoryNavData[];
  activities: Activity[];
  homeHref?: string;
}) {
  const tr = useT();
  const [open, setOpen] = useState<MenuKey>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveredAt = useRef(0);
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const enter = (key: MenuKey) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(key);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  };

  const trigger = (key: Exclude<MenuKey, null>, label: string) => (
    <button
      type="button"
      onMouseEnter={(e) => {
        hoveredAt.current = e.timeStamp;
        enter(key);
      }}
      onMouseLeave={leave}
      // The pointer arriving has just opened the menu: the click that follows must not close it.
      onClick={(e) => setOpen((v) => (v === key && e.timeStamp - hoveredAt.current > 600 ? null : key))}
      aria-expanded={open === key}
      className={cn(
        "relative flex h-full items-center gap-1 px-3.5 text-white/90 transition-colors hover:text-white",
        open === key && "text-white",
      )}
    >
      {tr(label)}
      <ChevronDown size={14} className={cn("transition-transform duration-300", open === key && "rotate-180")} />
      <span
        className={cn(
          "absolute inset-x-3 bottom-0 h-[3px] origin-left rounded-t bg-white transition-transform duration-300",
          open === key ? "scale-x-100" : "scale-x-0",
        )}
      />
    </button>
  );

  const link = (href: string, label: string) => {
    const active = href === homeHref ? pathname === href : pathname.startsWith(href);
    return (
      <Link
        href={href}
        className="group relative flex h-full items-center px-3.5 text-white/90 transition-colors hover:text-white"
      >
        {tr(label)}
        <span
          className={cn(
            "absolute inset-x-3 bottom-0 h-[3px] origin-left rounded-t bg-white transition-transform duration-300 group-hover:scale-x-100",
            active ? "scale-x-100" : "scale-x-0",
          )}
        />
      </Link>
    );
  };

  return (
    <nav ref={navRef} className="relative flex h-12 items-stretch text-sm font-semibold">
      {link(homeHref, "Início")}
      {trigger("empresa", "Empresa")}
      {trigger("servicos", "Serviços")}
      {trigger("pecas", "Peças")}
      {link("/marcas", "Marcas")}
      {link("/blog", "Notícias")}
      {link("/contacto", "Contacto")}

      <Link
        href="/cotacao"
        className="my-1.5 ml-auto flex items-center rounded-md bg-white px-4 font-bold text-brand-700 hover:bg-brand-50"
      >
        {tr("Pedir Cotação")}
      </Link>

      <Panel open={open === "empresa"} onEnter={() => enter("empresa")} onLeave={leave} className="left-0 w-64">
        {COMPANY_LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(null)} className="block rounded-md px-3 py-2 font-medium text-ink-700 hover:bg-ink-50 hover:text-brand-700">
            {tr(l.label)}
          </Link>
        ))}
      </Panel>

      <Panel open={open === "servicos"} onEnter={() => enter("servicos")} onLeave={leave} className="left-0 w-full">
        <div className="grid grid-cols-4 gap-4">
          {activities.map((a) => (
            <Link key={a.key} href={a.href} onClick={() => setOpen(null)} className="group">
              <div className="relative h-28 overflow-hidden rounded-md bg-white">
                <Image src={a.image} alt="" fill sizes="280px" className="object-contain" />
              </div>
              <p className="mt-2.5 font-bold text-ink-900 group-hover:text-brand-600">{tr(a.title)}</p>
              <p className="mt-0.5 text-xs leading-relaxed font-normal text-ink-500">{tr(a.description)}</p>
            </Link>
          ))}
        </div>
      </Panel>

      <Panel open={open === "pecas"} onEnter={() => enter("pecas")} onLeave={leave} className="left-0 w-full">
        <div className="grid grid-cols-[1fr_260px] gap-6">
          <div>
          <div className="mb-3 flex items-center gap-2 border-b border-ink-100 pb-3">
            <span className="mr-1 text-xs font-medium text-ink-500">{tr("Estado:")}</span>
            {CONDITION_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(null)}
                className="rounded border border-ink-200 px-2.5 py-1 text-xs font-medium text-ink-700 hover:border-brand-500 hover:text-brand-700"
              >
                {tr(l.label)}
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/loja?categoria=${c.slug}`}
                onClick={() => setOpen(null)}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium text-ink-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-ink-50">
                  {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="32px" className="object-cover" />}
                </span>
                <span className="leading-tight">
                  {tr(c.name)}
                  <span className="block text-xs font-normal text-ink-400">{c.productCount}{tr(" peças")}</span>
                </span>
              </Link>
            ))}
          </div>
          </div>
          <div className="flex flex-col justify-between border-l border-ink-100 pl-6">
            <div>
              <p className="text-base font-bold text-ink-900">{tr("Não sabe a referência?")}</p>
              <p className="mt-1.5 text-xs leading-relaxed font-normal text-ink-600">
                {tr("Escolha a marca e o modelo da sua máquina, ou envie-nos o número de série e uma foto da peça.")}
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/marcas" onClick={() => setOpen(null)} className="flex items-center justify-center gap-2 rounded-md bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                <Search size={15} />{tr(" Encontrar por máquina")}
              </Link>
              <Link href="/loja" onClick={() => setOpen(null)} className="flex items-center justify-center gap-2 rounded-md border border-ink-200 px-3 py-2 text-sm font-semibold text-ink-900 hover:border-brand-500 hover:text-brand-600">
                {tr("Ver todas as peças")}
              </Link>
            </div>
          </div>
        </div>
      </Panel>
    </nav>
  );
}

function Panel({
  open,
  onEnter,
  onLeave,
  className,
  children,
}: {
  open: boolean;
  onEnter: () => void;
  onLeave: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={cn(
        "absolute top-full z-50 rounded-b-md border border-t-0 border-ink-100 bg-white p-4 text-ink-700 shadow-lg shadow-ink-900/10 transition-all duration-150",
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
