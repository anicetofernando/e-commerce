import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileQuestion, Heart, MapPin, MessagesSquare, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/constants";
import { getSiteSettings, getUserOrders } from "@/lib/data";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { QUOTE_STATUS_CUSTOMER_LABELS, QUOTE_STATUS_STYLES, QUOTE_TYPE_LABELS } from "@/lib/quote";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("A Minha Conta") };
}
export const dynamic = "force-dynamic";

export default async function AccountOverviewPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const tr = await getT();
  const { email: emailStatus } = await searchParams;
  const user = await requireUser();
  const mine = { userId: user.id };

  const [{ quoteOnlyMode }, orders, quoteCount, quotes, unread, addressCount, wishlistCount] = await Promise.all([
    getSiteSettings(),
    getUserOrders(user.id),
    prisma.quoteRequest.count({ where: mine }),
    prisma.quoteRequest.findMany({ where: mine, orderBy: { lastActivityAt: "desc" }, take: 3, select: { id: true, number: true, type: true, status: true, lastActivityAt: true } }),
    prisma.customerMessage.count({ where: { ...mine, author: "EMPRESA", isRead: false } }),
    prisma.address.count({ where: mine }),
    prisma.wishlistItem.count({ where: mine }),
  ]);
  const showOrders = !quoteOnlyMode || orders.length > 0;
  const cards = [
    { href: "/conta/cotacoes", label: tr("Cotações"), count: quoteCount, Icon: FileQuestion },
    ...(showOrders ? [{ href: "/conta/pedidos", label: tr("Encomendas"), count: orders.length, Icon: Package }] : []),
    { href: "/conta/mensagens", label: tr("Mensagens por ler"), count: unread, Icon: MessagesSquare },
    { href: "/conta/enderecos", label: tr("Endereços"), count: addressCount, Icon: MapPin },
    { href: "/conta/favoritos", label: tr("Favoritos"), count: wishlistCount, Icon: Heart },
  ];
  const seeAll = "flex min-h-9 items-center gap-1 text-sm font-semibold text-brand-600 hover:underline";
  const empty = "rounded-lg border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500";
  const row = "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 p-4 hover:bg-ink-50";

  return (
    <div>
      {emailStatus === "confirmado" && user.emailVerified && (
        <p className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 size={16} className="shrink-0" />
          {tr("Email confirmado com sucesso.")}
        </p>
      )}
      <h1 className="text-2xl font-bold text-ink-900">
        {tr("Olá")}, {user.name.split(" ")[0]}
      </h1>
      <p className="mt-1 text-sm text-ink-500">{tr("Esta é a sua área de cliente Albimaq.")}</p>

      <div className={cn("mt-6 grid grid-cols-2 gap-3 sm:gap-4", cards.length === 5 ? "xl:grid-cols-5" : "xl:grid-cols-4")}>
        {cards.map(({ href, label, count, Icon }) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-lg border border-ink-100 bg-white p-4 hover:border-brand-300 last:odd:col-span-2 xl:last:odd:col-span-1">
            <Icon className="shrink-0 text-brand-600" size={22} />
            <span className="min-w-0">
              <span className="block text-lg font-bold text-ink-900">{count}</span>
              <span className="block text-xs text-ink-500">{label}</span>
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink-900">{tr("Cotações recentes")}</h2>
          <Link href="/conta/cotacoes" className={seeAll}>
            {tr("Ver todas")} <ArrowRight size={14} />
          </Link>
        </div>
        {quotes.length === 0 ? (
          <div className={empty}>
            <p className="mb-3">{tr("Ainda não pediu nenhuma cotação.")}</p>
            <Button href="/cotacao" size="sm">{tr("Pedir Cotação")}</Button>
          </div>
        ) : (
          <div className="divide-y divide-ink-100 rounded-lg border border-ink-100 bg-white">
            {quotes.map((q) => (
              <Link key={q.id} href={`/conta/cotacoes/${q.number}`} className={row}>
                <span>
                  <span className="block text-sm font-semibold text-ink-900">{q.number}</span>
                  <span className="block text-xs text-ink-500">
                    {tr(QUOTE_TYPE_LABELS[q.type])} · {formatDate(q.lastActivityAt)}
                  </span>
                </span>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", QUOTE_STATUS_STYLES[q.status])}>{tr(QUOTE_STATUS_CUSTOMER_LABELS[q.status])}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {showOrders && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink-900">{tr("Encomendas Recentes")}</h2>
            <Link href="/conta/pedidos" className={seeAll}>
              {tr("Ver todas")} <ArrowRight size={14} />
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className={empty}>{tr("Ainda não fez nenhuma encomenda.")}</p>
          ) : (
            <div className="divide-y divide-ink-100 rounded-lg border border-ink-100 bg-white">
              {orders.slice(0, 3).map((order) => (
                <Link key={order.id} href={`/conta/pedidos/${order.orderNumber}`} className={row}>
                  <span>
                    <span className="block text-sm font-semibold text-ink-900">{order.orderNumber}</span>
                    <span className="block text-xs text-ink-500">{formatDate(order.createdAt)}</span>
                  </span>
                  <Badge className={cn(ORDER_STATUS_STYLES[order.status])}>{tr(ORDER_STATUS_LABELS[order.status])}</Badge>
                  <span className="text-sm font-bold text-ink-900">{formatCurrency(order.total)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
