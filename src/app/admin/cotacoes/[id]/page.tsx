import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PROVINCE_LABELS } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { QuoteDetails } from "@/components/quote/quote-details";
import { QuoteConversation } from "@/components/quote/quote-conversation";
import { MessageComposer } from "@/components/quote/message-composer";
import { OfferCard } from "@/components/quote/offer-card";
import { QuoteAdminForm } from "@/components/admin/quote-admin-form";
import { OfferBuilder } from "@/components/admin/offer-builder";
import { sendAdminMessage, sendOffer } from "@/actions/quote-thread";
import { updateQuote } from "@/actions/quotes";
import { formatDate, cn } from "@/lib/utils";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_STYLES, QUOTE_TYPE_LABELS, readOfferItems } from "@/lib/quote";
import { uploadsAvailable } from "@/lib/uploads";

export const metadata: Metadata = { title: "Pedido de Cotação — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminQuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = await prisma.quoteRequest.findUnique({
    where: { id },
    include: {
      product: { select: { slug: true } },
      offers: { orderBy: { revision: "desc" } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!q) notFound();
  if (q.adminUnread) await prisma.quoteRequest.update({ where: { id }, data: { adminUnread: false } });

  const whatsapp = q.phone.replace(/\D/g, "");
  const location = [q.address, q.city, q.province ? PROVINCE_LABELS[q.province] : null].filter(Boolean).join(", ");
  const [current, ...older] = q.offers;
  const canQuote = q.status !== "FECHADA" && q.status !== "ACEITE";

  return (
    <div>
      <Link href="/admin/cotacoes" className="text-sm text-ink-500 hover:text-brand-600">
        ← Pedidos de Cotação
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <AdminPageHeader title={`${q.number} · ${QUOTE_TYPE_LABELS[q.type]}`} description={`Recebido a ${formatDate(q.createdAt)}`} />
        <span className={cn("mt-1 rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset", QUOTE_STATUS_STYLES[q.status])}>
          {QUOTE_STATUS_LABELS[q.status]}
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold text-ink-900">Pedido</h2>
            {q.productName && (
              <p className="mb-3 text-sm">
                <span className="text-ink-500">Produto: </span>
                {q.product ? (
                  <Link href={`/produto/${q.product.slug}`} target="_blank" className="font-medium text-brand-600 hover:underline">
                    {q.productName}
                  </Link>
                ) : (
                  <span className="font-medium">{q.productName}</span>
                )}
              </p>
            )}
            <QuoteDetails type={q.type} details={q.details} description={q.description} images={q.images} />
            {!q.description && q.images.length === 0 && Object.keys((q.details as object) ?? {}).length === 0 && (
              <p className="text-sm text-ink-500">O cliente não deixou detalhes; pergunte-lhe nas mensagens abaixo.</p>
            )}
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-1 text-sm font-bold text-ink-900">{current ? "Nova versão da cotação" : "Preparar cotação"}</h2>
            {canQuote ? (
              <>
                <p className="mb-4 text-xs text-ink-500">
                  {current
                    ? "Enviar uma nova versão substitui a cotação que está à espera de resposta."
                    : "Escreva as linhas com os preços. O cliente recebe-a por email e na área de cliente."}
                </p>
                <OfferBuilder
                  key={current?.id ?? "new"}
                  send={sendOffer.bind(null, q.id)}
                  starting={current ? { items: readOfferItems(current.items), terms: current.terms } : null}
                  suggestion={q.productName ?? QUOTE_TYPE_LABELS[q.type]}
                />
              </>
            ) : (
              <p className="text-sm text-ink-500">Este pedido está {QUOTE_STATUS_LABELS[q.status].toLowerCase()}. Mude o estado para enviar outra cotação.</p>
            )}
          </section>

          {current && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-ink-900">Cotações enviadas</h2>
              <OfferCard offer={current} number={q.number} forCustomer={false} />
              {older.map((o) => (
                <OfferCard key={o.id} offer={o} number={q.number} forCustomer={false} compact />
              ))}
            </section>
          )}

          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-1 text-sm font-bold text-ink-900">Mensagens com o cliente</h2>
            <p className="mb-4 text-xs text-ink-500">O cliente recebe cada mensagem por email e vê-a na área de cliente.</p>
            <QuoteConversation messages={q.messages} viewer="EMPRESA" />
            <div className="mt-4 border-t border-ink-100 pt-4">
              <MessageComposer
                action={sendAdminMessage.bind(null, q.id)}
                placeholder="Escreva ao cliente: pedir mais informação, explicar a cotação…"
                photosEnabled={uploadsAvailable()}
              />
            </div>
          </section>
        </div>

        <aside className="grid content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
          <section className="rounded-xl border border-ink-100 bg-white p-5 text-sm">
            <h2 className="mb-3 font-bold text-ink-900">Cliente</h2>
            <p className="font-semibold text-ink-900">{q.name}</p>
            {q.company && (
              <p className="text-ink-700">
                {q.company}
                {q.taxId && <span className="text-ink-500"> · NUIT {q.taxId}</span>}
              </p>
            )}
            <p className="mt-2">
              <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Cotação ${q.number}`)}`} className="text-brand-600 hover:underline">
                {q.email}
              </a>
              {!q.emailConfirmed && <span className="ml-1 text-xs text-amber-600">(email por confirmar)</span>}
            </p>
            <p>
              <a href={`tel:${q.phone}`} className="hover:underline">
                {q.phone}
              </a>
              {whatsapp && (
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="ml-2 text-xs font-semibold text-green-700 hover:underline">
                  WhatsApp
                </a>
              )}
            </p>
            {location && <p className="mt-2 text-ink-600">{location}</p>}
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <QuoteAdminForm save={updateQuote.bind(null, q.id)} status={q.status} adminNotes={q.adminNotes ?? ""} />
            <p className="mt-3 text-xs text-ink-500">
              Ao mudar para Em análise, Aceite, Recusada ou Concluída, o cliente é avisado por email.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
