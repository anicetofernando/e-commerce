import { getT } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, FileQuestion } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { needsPassword } from "@/lib/google-account";
import { prisma } from "@/lib/db";
import { formatDate, formatCurrency, cn } from "@/lib/utils";
import { QUOTE_STATUS_CUSTOMER_LABELS, QUOTE_STATUS_STYLES, QUOTE_TYPE_LABELS } from "@/lib/quote";
import { DataTable } from "@/components/admin/data-table";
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
        <DataTable
          columns={[{ label: tr("Pedido") }, { label: tr("Serviço") }, { label: tr("Atualizado") }, { label: tr("Valor"), align: "right" }, { label: tr("Estado") }]}
          rows={quotes.map((q) => {
            const total = q.offers[0]?.total;
            const status = tr(QUOTE_STATUS_CUSTOMER_LABELS[q.status]);
            return {
              id: q.id,
              highlight: q.customerUnread,
              sort: [q.number, tr(QUOTE_TYPE_LABELS[q.type]), +q.lastActivityAt, total ? Number(total) : null, status],
              cells: [
                <Link key="n" href={`/conta/cotacoes/${q.number}`} className="flex min-h-9 items-center gap-2 font-bold whitespace-nowrap text-brand-600 hover:underline">
                  {q.customerUnread && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label={tr("Novidades")} />}
                  {q.number}
                </Link>,
                <div key="t" className="min-w-36">
                  {tr(QUOTE_TYPE_LABELS[q.type])}
                  {subject(q) && <span className="block text-xs text-ink-500">{subject(q)}</span>}
                </div>,
                <span key="d" className="whitespace-nowrap">{formatDate(q.lastActivityAt)}</span>,
                <span key="v" className="font-semibold whitespace-nowrap text-ink-900">{total ? formatCurrency(Number(total)) : "—"}</span>,
                <span key="s" className={cn("rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset", QUOTE_STATUS_STYLES[q.status])}>{status}</span>,
              ],
            };
          })}
        />
      )}
    </div>
  );
}
