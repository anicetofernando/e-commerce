import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser, mustConfirmEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ThemeStyle } from "@/components/layout/theme-style";
import { getSiteSettings } from "@/lib/data";
import { PROVINCE_LABELS } from "@/lib/constants";
import { QUOTE_TYPE_LABELS, readOfferItems } from "@/lib/quote";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PrintButton } from "@/components/quote/print-button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cotação", robots: { index: false } };

/** Printable quotation (the browser's "Save as PDF" makes the PDF). Owner or admin only. */
export default async function PrintQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ versao?: string }>;
}) {
  const [{ number }, { versao }] = await Promise.all([params, searchParams]);
  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?redirect=/imprimir/cotacao/${number}`);
  if (mustConfirmEmail(user)) redirect("/verificar-email");

  const quote = await prisma.quoteRequest.findUnique({
    where: { number },
    include: { offers: { orderBy: { revision: "desc" } } },
  });
  if (!quote || (quote.userId !== user.id && user.role !== "ADMIN")) notFound();
  const offer = quote.offers.find((o) => String(o.revision) === versao) ?? quote.offers[0];
  if (!offer) notFound();

  const settings = await getSiteSettings();
  const items = readOfferItems(offer.items);
  const location = [quote.address, quote.city, quote.province ? PROVINCE_LABELS[quote.province] : null].filter(Boolean).join(", ");

  return (
    <div className="min-h-screen bg-ink-100 py-8 print:bg-white print:py-0">
      <ThemeStyle theme={settings.theme} />
      <div className="mx-auto mb-4 flex max-w-[210mm] justify-end px-4 print:hidden">
        <PrintButton />
      </div>
      <article className="mx-auto max-w-[210mm] bg-white p-10 text-sm text-ink-900 shadow-sm print:max-w-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6 border-b-4 border-brand-600 pb-6">
          <div>
            <Image src="/images/logo/logos.png" alt="Albimaq" width={170} height={48} className="h-auto w-[170px]" priority />
            <p className="mt-3 font-bold">{settings.companyName}</p>
            <p className="text-xs text-ink-600">{settings.address}</p>
            <p className="text-xs text-ink-600">
              {settings.phonePrimary} · {settings.email}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black tracking-tight text-brand-600">COTAÇÃO</p>
            <p className="mt-1 font-bold">
              {quote.number}
              {offer.revision > 1 && ` · v${offer.revision}`}
            </p>
            <p className="text-xs text-ink-600">Data: {formatDate(offer.createdAt)}</p>
            {offer.validUntil && <p className="text-xs text-ink-600">Válida até: {formatDate(offer.validUntil)}</p>}
          </div>
        </header>

        <section className="grid grid-cols-2 gap-6 py-6">
          <div>
            <p className="mb-1 text-xs font-bold text-ink-500 uppercase">Cliente</p>
            <p className="font-bold">{quote.company ?? quote.name}</p>
            {quote.company && <p>{quote.name}</p>}
            {quote.taxId && <p>NUIT: {quote.taxId}</p>}
            {location && <p>{location}</p>}
            <p>
              {quote.phone} · {quote.email}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs font-bold text-ink-500 uppercase">Referente a</p>
            <p className="font-bold">{QUOTE_TYPE_LABELS[quote.type]}</p>
            {quote.productName && <p>{quote.productName}</p>}
          </div>
        </section>

        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-ink-900 text-left text-xs uppercase">
              <th className="py-2 pr-2">#</th>
              <th className="py-2 pr-2">Descrição</th>
              <th className="px-2 py-2 text-center">Qtd.</th>
              <th className="px-2 py-2 text-right">Preço unit.</th>
              <th className="py-2 pl-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-b border-ink-100">
                <td className="py-2 pr-2 text-ink-500">{i + 1}</td>
                <td className="py-2 pr-2">{item.description}</td>
                <td className="px-2 py-2 text-center">{item.quantity}</td>
                <td className="px-2 py-2 text-right whitespace-nowrap">{formatCurrency(item.unitPrice)}</td>
                <td className="py-2 pl-2 text-right whitespace-nowrap">{formatCurrency(item.quantity * item.unitPrice)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="pt-4 text-right text-base font-bold">
                Total
              </td>
              <td className="pt-4 pl-2 text-right text-lg font-black whitespace-nowrap text-brand-600">{formatCurrency(Number(offer.total))}</td>
            </tr>
          </tfoot>
        </table>

        {offer.terms && (
          <section className="mt-8">
            <p className="mb-1 text-xs font-bold text-ink-500 uppercase">Condições</p>
            <p className="whitespace-pre-line text-ink-700">{offer.terms}</p>
          </section>
        )}

        <footer className="mt-12 border-t border-ink-200 pt-4 text-xs text-ink-500">
          Para aceitar esta cotação, entre na sua área de cliente em {(process.env.NEXT_PUBLIC_SITE_URL || "loja.albimaq.co.mz").replace(/^https?:\/\//, "")} ou contacte-nos pelo {settings.phonePrimary}.
        </footer>
      </article>
    </div>
  );
}
