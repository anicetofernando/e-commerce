"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, ArrowRight, Building2, Newspaper, HelpCircle, Phone, Search, Handshake } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACTIVITY_ICONS, type Activity } from "@/components/home/activities";
import type { CategoryNavData } from "@/lib/types";

type MenuKey = "empresa" | "servicos" | "pecas" | null;

const CONDITION_LINKS = [
  { href: "/loja?condicao=NOVO", label: "Novas" },
  { href: "/loja?condicao=RECONDICIONADO", label: "Recondicionadas" },
  { href: "/loja?condicao=USADO", label: "Usadas" },
];

const COMPANY_LINKS = [
  { href: "/sobre", label: "Sobre Nós", hint: "História, missão e valores", icon: Building2 },
  { href: "/#clientes", label: "Clientes e Parceiros", hint: "Empresas que confiam em nós", icon: Handshake },
  { href: "/blog", label: "Notícias", hint: "Novidades e dicas técnicas", icon: Newspaper },
  { href: "/faq", label: "Perguntas Frequentes", hint: "Encomendas, entregas, garantias", icon: HelpCircle },
  { href: "/contacto", label: "Contacto", hint: "Morada, telefones e horário", icon: Phone },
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
  const [open, setOpen] = useState<MenuKey>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
      onMouseEnter={() => enter(key)}
      onMouseLeave={leave}
      onClick={() => setOpen((v) => (v === key ? null : key))}
      aria-expanded={open === key}
      className={cn(
        "relative flex h-full items-center gap-1 px-3.5 text-white/90 transition-colors hover:text-white",
        open === key && "text-white",
      )}
    >
      {label}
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
        {label}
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
        className="group ml-auto my-1.5 flex items-center gap-2 rounded-md bg-white px-4 font-bold text-brand-700 shadow-sm transition-all hover:-translate-y-px hover:shadow-md"
      >
        Pedir Cotação
        <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
      </Link>

      <Panel open={open === "empresa"} onEnter={() => enter("empresa")} onLeave={leave} className="left-0 w-[560px]">
        <div className="grid grid-cols-2 gap-1">
          {COMPANY_LINKS.map((l, i) => (
            <MenuLink key={l.href} href={l.href} icon={<l.icon size={18} />} title={l.label} hint={l.hint} index={i} onPick={() => setOpen(null)} />
          ))}
        </div>
      </Panel>

      <Panel open={open === "servicos"} onEnter={() => enter("servicos")} onLeave={leave} className="left-0 w-full">
        <div className="grid grid-cols-4 gap-4">
          {activities.map((a, i) => {
            const Icon = ACTIVITY_ICONS[a.key];
            return (
            <Link
              key={a.key}
              href={a.href}
              onClick={() => setOpen(null)}
              style={{ transitionDelay: open === "servicos" ? `${60 + i * 50}ms` : "0ms" }}
              className={cn(
                "group overflow-hidden rounded-xl border border-ink-100 bg-white transition-all duration-500 hover:border-brand-200 hover:shadow-lg",
                open === "servicos" ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
              )}
            >
              <div className="relative h-28 overflow-hidden bg-ink-900">
                <Image src={a.image} alt="" fill sizes="280px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
              </div>
              <div className="p-3.5">
                <p className="flex items-center gap-2 font-bold text-ink-900 group-hover:text-brand-600">
                  <Icon size={16} className="text-brand-600" /> {a.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed font-normal text-ink-500">{a.description}</p>
              </div>
            </Link>
            );
          })}
        </div>
      </Panel>

      <Panel open={open === "pecas"} onEnter={() => enter("pecas")} onLeave={leave} className="left-0 w-full">
        <div className="grid grid-cols-[1fr_260px] gap-6">
          <div>
          <div className="mb-3 flex items-center gap-2 border-b border-ink-100 pb-3">
            <span className="mr-1 text-xs font-bold tracking-widest text-ink-400 uppercase">Estado</span>
            {CONDITION_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(null)}
                className="rounded-full border border-ink-200 px-3 py-1 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              >
                {l.label}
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
                  {c.name}
                  <span className="block text-xs font-normal text-ink-400">{c.productCount} peças</span>
                </span>
              </Link>
            ))}
          </div>
          </div>
          <div className="flex flex-col justify-between rounded-xl bg-ink-900 p-5 text-white">
            <div>
              <p className="text-base font-bold">Não sabe a referência?</p>
              <p className="mt-1.5 text-xs leading-relaxed font-normal text-white/70">
                Escolha a marca e o modelo da sua máquina, ou envie-nos o número de série e uma foto da peça.
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/marcas" onClick={() => setOpen(null)} className="flex items-center justify-center gap-2 rounded-md bg-brand-600 px-3 py-2 text-sm font-bold hover:bg-brand-500">
                <Search size={15} /> Encontrar por máquina
              </Link>
              <Link href="/loja" onClick={() => setOpen(null)} className="flex items-center justify-center gap-2 rounded-md bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20">
                Ver todas as peças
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
        "absolute top-full z-50 rounded-b-xl border border-t-0 border-ink-100 bg-white p-4 text-ink-700 shadow-2xl shadow-ink-900/15 transition-all duration-300",
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MenuLink({
  href,
  icon,
  title,
  hint,
  index,
  onPick,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  hint: string;
  index: number;
  onPick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onPick}
      style={{ animationDelay: `${index * 40}ms` }}
      className="group flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-brand-50"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
        {icon}
      </span>
      <span>
        <span className="block font-semibold text-ink-900 group-hover:text-brand-700">{title}</span>
        <span className="block text-xs font-normal text-ink-500">{hint}</span>
      </span>
    </Link>
  );
}
