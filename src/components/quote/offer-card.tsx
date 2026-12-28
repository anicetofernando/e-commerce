import { getT } from "@/lib/i18n/server";
import { makeTranslate } from "@/lib/i18n/shared";
import Link from "next/link";
import { FileDown } from "lucide-react";
import type { QuoteOfferStatus } from "@/generated/prisma/enums";
import { isOfferExpired, readOfferItems } from "@/lib/quote";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { respondToOffer } from "@/actions/quote-thread";
import { OfferResponse } from "./offer-response";

export type OfferView = {
  id: string;
  revision: number;
  items: unknown;
  total: unknown;
  validUntil: Date | null;
  terms: string | null;
  status: QuoteOfferStatus;
  responseNote: string | null;
  respondedAt: Date | null;
  createdAt: Date;
};

const OFFER_STATUS: Record<QuoteOfferStatus, { label: string; className: string }> = {
  PENDENTE: { label: "À espera da sua resposta", className: "bg-blue-50 text-blue-700 ring-blue-600/20" },
    ACEITE: { label: "Aceite", className: "bg-green-50 text-green-700 ring-green-600/20" },
    RECUSADA: { label: "Recusada", className: "bg-red-50 text-red-700 ring-red-600/20" },
    SUBSTITUIDA: { label: "Substituída", className: "bg-ink-100 text-ink-600 ring-ink-500/20" },
};

/** A priced quotation: lines, total, validity, conditions and (for the customer) the answer buttons. */
export async function OfferCard({
  offer,
  number,
  forCustomer,
  compact = false,
}: {
  offer: OfferView;
  number: string;
  forCustomer: boolean;
  compact?: boolean;
}) {
  const tr = forCustomer ? await getT() : makeTranslate(null);
  const items = readOfferItems(offer.items);
  const expired = offer.status === "PENDENTE" && isOfferExpired(offer.validUntil);
  const badge = forCustomer || offer.status !== "PENDENTE" ? OFFER_STATUS[offer.status] : { ...OFFER_STATUS.PENDENTE, label: "À espera do cliente" };

  return (
    <div className={cn("rounded-xl border bg-white", offer.status === "PENDENTE" ? "border-brand-200 ring-1 ring-brand-100" : "border-ink-100")}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 px-5 py-3">
        <div>
          <p className="font-bold text-ink-900">
            {tr("Cotação da Albimaq")}{offer.revision > 1 && <span className="font-normal text-ink-500">{tr(" · versão ")}{offer.revision}</span>}
          </p>
          <p className="text-xs text-ink-500">
            {tr("Enviada a ")}{formatDate(offer.createdAt)}
            {offer.validUntil && ` · ${tr("válida até")} ${formatDate(offer.validUntil)}`}
          </p>
        </div>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", expired ? OFFER_STATUS.SUBSTITUIDA.className : badge.className)}>
          {expired ? tr("Expirada") : tr(badge.label)}
        </span>
      </div>

      {!compact && (
        <div className="overflow-x-auto px-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs text-ink-500 uppercase">
                <th className="py-2 pr-2 font-semibold">{tr("Descrição")}</th>
                <th className="px-2 py-2 text-center font-semibold">{tr("Qtd.")}</th>
                <th className="px-2 py-2 text-right font-semibold">{tr("Preço")}</th>
                <th className="py-2 pl-2 text-right font-semibold">{tr("Subtotal")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {items.map((item, i) => (
                <tr key={i}>
                  <td className="py-2 pr-2 text-ink-900">{item.description}</td>
                  <td className="px-2 py-2 text-center text-ink-700">{item.quantity}</td>
                  <td className="px-2 py-2 text-right whitespace-nowrap text-ink-700">{formatCurrency(item.unitPrice)}</td>
                  <td className="py-2 pl-2 text-right whitespace-nowrap text-ink-900">{formatCurrency(item.quantity * item.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex items-center justify-between px-5 py-3">
        <span className="text-sm font-semibold text-ink-700">{tr("Total")}</span>
        <span className="text-xl font-black text-brand-600">{formatCurrency(Number(offer.total))}</span>
      </div>

      {!compact && offer.terms && <p className="border-t border-ink-100 px-5 py-3 text-sm whitespace-pre-line text-ink-600">{offer.terms}</p>}
      {offer.responseNote && (
        <p className="border-t border-ink-100 px-5 py-3 text-sm text-ink-600">
          <span className="font-semibold text-ink-800">{tr("Nota do cliente:")}</span> {offer.responseNote}
        </p>
      )}

      {!compact && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-t border-ink-100 px-5 py-4">
          {forCustomer && offer.status === "PENDENTE" && !expired ? (
            <OfferResponse
              acceptAction={respondToOffer.bind(null, offer.id, "ACEITE")}
              declineAction={respondToOffer.bind(null, offer.id, "RECUSADA")}
            />
          ) : <span />}
          <Link
            href={`/imprimir/cotacao/${number}?versao=${offer.revision}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-brand-600"
          >
            <FileDown size={16} />
            {tr("Imprimir / PDF")}
          </Link>
        </div>
      )}
      {forCustomer && expired && (
        <p className="border-t border-ink-100 px-5 py-3 text-sm text-ink-600">{tr("Esta cotação expirou. Envie-nos uma mensagem para a atualizarmos.")}</p>
      )}
    </div>
  );
}
