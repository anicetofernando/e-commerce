import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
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
      {quotes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-ink-200 bg-white p-10 text-center text-sm text-ink-500">
          Ainda não chegou nenhum pedido de cotação.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-ink-100 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-ink-100 bg-ink-50/60 text-left text-xs font-semibold text-ink-500 uppercase">
              <tr>
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Atualizado</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {quotes.map((q) => (
                <tr key={q.id} className={cn("hover:bg-ink-50/60", q.adminUnread && "bg-brand-50/50")}>
                  <td className="px-4 py-3">
                    {q.adminUnread && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-brand-600" aria-label="Novidades" />}
                    <Link href={`/admin/cotacoes/${q.id}`} className="font-semibold text-brand-600 hover:underline">
                      {q.number}
                    </Link>
                    {q.images.length > 0 && <span className="ml-2 text-xs text-ink-400">📷 {q.images.length}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink-900">{q.name}</p>
                    <p className="text-xs text-ink-500">
                      {q.email}
                      {!q.emailConfirmed && <span className="ml-1 text-amber-600">(email por confirmar)</span>}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-ink-700">
                    {QUOTE_TYPE_LABELS[q.type]}
                    {q.productName && <p className="text-xs text-ink-500">{q.productName}</p>}
                  </td>
                  <td className="px-4 py-3 text-ink-600">{formatDate(q.lastActivityAt)}</td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", QUOTE_STATUS_STYLES[q.status])}>
                      {QUOTE_STATUS_LABELS[q.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
