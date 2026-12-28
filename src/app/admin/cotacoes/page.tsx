import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DataTable } from "@/components/admin/data-table";
import { formatDate, cn } from "@/lib/utils";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_STYLES, QUOTE_TYPE_LABELS } from "@/lib/quote";

export const metadata: Metadata = { title: "Pedidos de Cotação — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const quotes = await prisma.quoteRequest.findMany({ orderBy: [{ adminUnread: "desc" }, { lastActivityAt: "desc" }], take: 200 });
  const open = quotes.filter((q) => q.adminUnread).length;

  return (
    <div>
      <AdminPageHeader
        title="Pedidos de Cotação"
        description={`${quotes.length} ${quotes.length === 1 ? "pedido" : "pedidos"}, ${open} com novidades por ver.`}
      />
      <DataTable
        columns={[{ label: "Pedido" }, { label: "Cliente" }, { label: "Tipo" }, { label: "Atualizado" }, { label: "Estado" }]}
        empty="Ainda não chegou nenhum pedido de cotação."
        rows={quotes.map((q) => ({
          id: q.id,
          highlight: q.adminUnread,
          sort: [q.number, q.name, QUOTE_TYPE_LABELS[q.type], +q.lastActivityAt, QUOTE_STATUS_LABELS[q.status]],
          cells: [
            <div key="n" className="whitespace-nowrap">
              {q.adminUnread && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-brand-600" aria-label="Novidades" />}
              <Link href={`/admin/cotacoes/${q.id}`} className="font-semibold text-brand-600 hover:underline">{q.number}</Link>
              {q.images.length > 0 && <span className="block text-xs text-ink-500">{q.images.length} {q.images.length === 1 ? "foto" : "fotos"}</span>}
            </div>,
            <div key="c">
              <p className="font-medium text-ink-900">{q.name}</p>
              <p className="text-xs whitespace-nowrap text-ink-500">
                {q.email}
                {!q.emailConfirmed && <span className="ml-1 text-amber-700">(email por confirmar)</span>}
              </p>
            </div>,
            <div key="t" className="min-w-32">
              {QUOTE_TYPE_LABELS[q.type]}
              {q.productName && <p className="text-xs text-ink-500">{q.productName}</p>}
            </div>,
            <span key="d" className="whitespace-nowrap">{formatDate(q.lastActivityAt)}</span>,
            <span key="s" className={cn("rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset", QUOTE_STATUS_STYLES[q.status])}>{QUOTE_STATUS_LABELS[q.status]}</span>,
          ],
        }))}
      />
    </div>
  );
}
