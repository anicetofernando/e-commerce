import { getT } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ChevronRight, FileQuestion } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { needsPassword } from "@/lib/google-account";
import { prisma } from "@/lib/db";
import { formatDate, formatCurrency, cn } from "@/lib/utils";
import { QUOTE_STATUS_CUSTOMER_LABELS, QUOTE_STATUS_STYLES, QUOTE_TYPE_LABELS } from "@/lib/quote";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("As Minhas Cotações") };
}
export const dynamic = "force-dynamic";

export default async function MyQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ confirmado?: string; senha?: string }>;
}) {
  const tr = await getT();
  const user = await requireUser();
  const params = await searchParams;
  const quotes = await prisma.quoteRequest.findMany({
    where: { userId: user.id },
    orderBy: { lastActivityAt: "desc" },
    select: {
      id: true,
      number: true,
      type: true,
      status: true,
      productName: true,
      description: true,
      customerUnread: true,
      lastActivityAt: true,
      offers: { where: { status: { not: "SUBSTITUIDA" } },
    orderBy: { revision: "desc" },
    take: 1, select: { total: true } },
    },
  });

  const notice = params.senha
    ? tr("Palavra-passe guardada. Já pode entrar com o seu email e palavra-passe.")
    : params.confirmado
      ? tr("Email confirmado. Os seus pedidos estão abaixo.")
      : null;
  const subject = (q: (typeof quotes)[number]) => q.productName ?? q.description?.split("\n")[0] ?? "";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">{tr("As Minhas Cotações")}</h1>
          <p className="text-sm text-ink-500">{tr("Os seus pedidos de preço, as cotações que lhe enviámos e as nossas mensagens.")}</p>
        </div>
        <Button href="/cotacao" size="sm">
          {tr("Novo pedido")}
        </Button>
      </div>

      {notice && (
        <p className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 size={16} className="shrink-0" />
          {notice}
        </p>
      )}
      {needsPassword(user) && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {tr("A sua conta ainda não tem palavra-passe.")}{" "}
          <Link href="/definir-senha" className="font-semibold underline">
            {tr("Definir agora")}
          </Link>
        </p>
      )}

      {quotes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-ink-200 p-10 text-center">
          <FileQuestion size={32} className="text-ink-300" />
          <p className="font-semibold text-ink-900">{tr("Peça o seu primeiro preço")}</p>
          <p className="text-sm text-ink-500">{tr("Peças, aluguer, reparação, manutenção ou transporte. Respondemos aqui e por email.")}</p>
          <Button href="/cotacao" size="sm">
            {tr("Pedir cotação")}
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-100 bg-white">
          <div className="hidden grid-cols-[1.5fr_1.6fr_1fr_1fr_1.1fr_20px] gap-3 border-b border-ink-100 bg-ink-50/60 px-4 py-2.5 text-xs font-semibold text-ink-500 uppercase md:grid">
            <span>{tr("Pedido")}</span>
            <span>{tr("Serviço")}</span>
            <span>{tr("Atualizado")}</span>
            <span className="text-right">{tr("Valor")}</span>
            <span>{tr("Estado")}</span>
            <span />
          </div>
          <ul className="divide-y divide-ink-100">
            {quotes.map((q) => {
              const total = q.offers[0]?.total;
              return (
                <li key={q.id}>
                  <Link
                    href={`/conta/cotacoes/${q.number}`}
                    className={cn(
                      "grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3.5 hover:bg-ink-50/60 md:grid-cols-[1.5fr_1.6fr_1fr_1fr_1.1fr_20px]",
                      q.customerUnread && "bg-brand-50/50",
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-bold whitespace-nowrap text-ink-900">
                      {q.customerUnread && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label={tr("Novidades")} />}
                      {q.number}
                    </span>
                    <span className="min-w-0 text-sm text-ink-700 max-md:col-start-1">
                      {tr(QUOTE_TYPE_LABELS[q.type])}
                      {subject(q) && <span className="block truncate text-xs text-ink-500">{subject(q)}</span>}
                    </span>
                    <span className="text-xs text-ink-500 max-md:col-start-1 md:text-sm">{formatDate(q.lastActivityAt)}</span>
                    <span className="text-sm font-semibold text-ink-900 max-md:hidden md:text-right">{total ? formatCurrency(Number(total)) : "—"}</span>
                    <span className="max-md:col-start-2 max-md:row-span-3 max-md:row-start-1 max-md:self-center">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset", QUOTE_STATUS_STYLES[q.status])}>
                        {tr(QUOTE_STATUS_CUSTOMER_LABELS[q.status])}
                      </span>
                    </span>
                    <ChevronRight size={18} className="text-ink-300 max-md:hidden" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
