import { getT } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PROVINCE_LABELS } from "@/lib/constants";
import { formatDate, cn } from "@/lib/utils";
import { QUOTE_STATUS_CUSTOMER_LABELS, QUOTE_STATUS_STYLES, QUOTE_TYPE_LABELS } from "@/lib/quote";
import { uploadsAvailable } from "@/lib/uploads";
import { sendCustomerMessage } from "@/actions/quote-thread";
import { QuoteDetails } from "@/components/quote/quote-details";
import { QuoteProgress } from "@/components/quote/quote-progress";
import { QuoteConversation } from "@/components/quote/quote-conversation";
import { MessageComposer } from "@/components/quote/message-composer";
import { OfferCard } from "@/components/quote/offer-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ number: string }> }): Promise<Metadata> {
  return { title: `${(await getT())("Cotação")} ${(await params).number}` };
}

const NEXT_STEP: Record<string, string> = {
  NOVA: "Recebemos o seu pedido. A nossa equipa vai analisá-lo e enviar-lhe a cotação aqui e por email.",
  EM_ANALISE: "Estamos a preparar a sua cotação. Se precisarmos de mais informação, escrevemos-lhe aqui.",
  RESPONDIDA: "A sua cotação está pronta. Veja os valores abaixo e aceite ou recuse.",
  ACEITE: "Aceitou a cotação. Vamos contactá-lo para combinar o pagamento e a entrega.",
  RECUSADA: "Este pedido foi recusado. Pode escrever-nos abaixo se quiser outra proposta.",
  FECHADA: "Pedido concluído. Obrigado por escolher a Albimaq.",
};

export default async function MyQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ enviado?: string; confirmado?: string }>;
}) {
  const tr = await getT();
  const user = await requireUser();
  const [{ number }, flags] = await Promise.all([params, searchParams]);
  const quote = await prisma.quoteRequest.findUnique({
    where: { number },
    include: {
      offers: { orderBy: { revision: "desc" } },
    messages: { orderBy: { createdAt: "asc" } },
    product: { select: { slug: true } },
    },
  });
  if (!quote || quote.userId !== user.id) notFound();
  if (quote.customerUnread) {
    await prisma.quoteRequest.update({ where: { id: quote.id },
    data: { customerUnread: false } });
  }

  const [current, ...older] = quote.offers;
  const notice = flags.enviado
    ? tr("Pedido enviado. Vai receber a cotação aqui e por email.")
    : flags.confirmado
      ? tr("Email confirmado. Este é o seu pedido; acompanhe-o aqui.")
      : null;
  const location = [quote.address, quote.city, quote.province ? PROVINCE_LABELS[quote.province] : null].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/conta/cotacoes" className="inline-flex items-center gap-1 text-sm text-ink-500 hover:text-brand-600">
          <ArrowLeft size={14} />
          {tr("As Minhas Cotações")}
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink-900">{quote.number}</h1>
            <p className="text-sm text-ink-500">
              {tr(QUOTE_TYPE_LABELS[quote.type])}
              {quote.productName && ` · ${quote.productName}`}{tr(" · enviado a ")}{formatDate(quote.createdAt)}
            </p>
          </div>
          <span className={cn("rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset", QUOTE_STATUS_STYLES[quote.status])}>
            {tr(QUOTE_STATUS_CUSTOMER_LABELS[quote.status])}
          </span>
        </div>
      </div>

      {notice && (
        <p className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 size={16} className="shrink-0" />
          {notice}
        </p>
      )}

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <QuoteProgress status={quote.status} />
        <p className="mt-4 text-sm text-ink-600">{tr(NEXT_STEP[quote.status])}</p>
      </section>

      {current && <OfferCard offer={current} number={quote.number} forCustomer />}
      {older.length > 0 && (
        <details className="rounded-xl border border-ink-100 bg-white p-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink-700">{tr("Versões anteriores")} ({older.length})</summary>
          <div className="mt-3 space-y-3">
            {older.map((o) => (
              <OfferCard key={o.id} offer={o} number={quote.number} forCustomer compact />
            ))}
          </div>
        </details>
      )}

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-1 font-bold text-ink-900">{tr("Mensagens")}</h2>
        <p className="mb-4 text-sm text-ink-500">{tr("Fale connosco sobre este pedido. Cada resposta chega-lhe também por email.")}</p>
        <QuoteConversation messages={quote.messages} viewer="CLIENTE" />
        <div className="mt-4 border-t border-ink-100 pt-4">
          <MessageComposer
            action={sendCustomerMessage.bind(null, quote.number)}
            placeholder={tr("Escreva a sua mensagem…")}
            photosEnabled={uploadsAvailable()}
          />
        </div>
      </section>

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-3 font-bold text-ink-900">{tr("O seu pedido")}</h2>
        {quote.productName && (
          <p className="mb-3 text-sm">
            <span className="text-ink-500">{tr("Produto: ")}</span>
            {quote.product ? (
              <Link href={`/produto/${quote.product.slug}`} className="font-medium text-brand-600 hover:underline">
                {quote.productName}
              </Link>
            ) : (
              <span className="font-medium">{quote.productName}</span>
            )}
          </p>
        )}
        <QuoteDetails type={quote.type} details={quote.details} description={quote.description} images={quote.images} />
        <dl className="mt-4 grid gap-1 border-t border-ink-100 pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="inline text-ink-500">{tr("Contacto: ")}</dt>
            <dd className="inline font-medium">
              {quote.name} · {quote.phone}
            </dd>
          </div>
          {quote.company && (
            <div>
              <dt className="inline text-ink-500">{tr("Empresa: ")}</dt>
              <dd className="inline font-medium">
                {quote.company}
                {quote.taxId && ` (NUIT ${quote.taxId})`}
              </dd>
            </div>
          )}
          {location && (
            <div className="sm:col-span-2">
              <dt className="inline text-ink-500">{tr("Endereço: ")}</dt>
              <dd className="inline font-medium">{location}</dd>
            </div>
          )}
        </dl>
      </section>
    </div>
  );
}
