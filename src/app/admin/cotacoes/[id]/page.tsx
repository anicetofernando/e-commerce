import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { QuoteDetails } from "@/components/quote/quote-details";
import { QuoteAdminForm } from "@/components/admin/quote-admin-form";
import { formatDate } from "@/lib/utils";
import { QUOTE_TYPE_LABELS } from "@/lib/quote";

export const metadata: Metadata = { title: "Pedido de Cotação — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminQuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = await prisma.quoteRequest.findUnique({ where: { id }, include: { product: { select: { slug: true } } } });
  if (!q) notFound();

  const whatsapp = q.phone.replace(/\D/g, "");

  return (
    <div>
      <Link href="/admin/cotacoes" className="text-sm text-ink-500 hover:text-brand-600">
        ← Pedidos de Cotação
      </Link>
      <AdminPageHeader title={`${q.number} · ${QUOTE_TYPE_LABELS[q.type]}`} description={`Recebido a ${formatDate(q.createdAt)}`} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold text-ink-900">Cliente</h2>
            <dl className="grid gap-y-1.5 text-sm sm:grid-cols-2">
              <div><dt className="inline text-ink-500">Nome: </dt><dd className="inline font-medium">{q.name}</dd></div>
              {q.company && <div><dt className="inline text-ink-500">Empresa: </dt><dd className="inline font-medium">{q.company}</dd></div>}
              <div>
                <dt className="inline text-ink-500">Email: </dt>
                <dd className="inline font-medium">
                  <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Cotação ${q.number}`)}`} className="text-brand-600 hover:underline">{q.email}</a>
                  {!q.emailConfirmed && <span className="ml-1 text-xs text-amber-600">(por confirmar)</span>}
                </dd>
              </div>
              <div>
                <dt className="inline text-ink-500">Telefone: </dt>
                <dd className="inline font-medium">
                  <a href={`tel:${q.phone}`} className="hover:underline">{q.phone}</a>
                  {whatsapp && (
                    <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="ml-2 text-xs font-semibold text-green-700 hover:underline">
                      WhatsApp
                    </a>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold text-ink-900">Pedido</h2>
            {q.productName && (
              <p className="mb-3 text-sm">
                <span className="text-ink-500">Produto: </span>
                {q.product ? (
                  <Link href={`/produto/${q.product.slug}`} target="_blank" className="font-medium text-brand-600 hover:underline">{q.productName}</Link>
                ) : (
                  <span className="font-medium">{q.productName}</span>
                )}
              </p>
            )}
            <QuoteDetails type={q.type} details={q.details} description={q.description} images={q.images} />
            {!q.description && q.images.length === 0 && Object.keys((q.details as object) ?? {}).length === 0 && (
              <p className="text-sm text-ink-500">O cliente não deixou detalhes; contacte-o diretamente.</p>
            )}
          </section>
        </div>

        <aside className="rounded-xl border border-ink-100 bg-white p-5">
          <QuoteAdminForm id={q.id} status={q.status} adminNotes={q.adminNotes ?? ""} />
        </aside>
      </div>
    </div>
  );
}
