import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, FileQuestion } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, cn } from "@/lib/utils";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_STYLES, QUOTE_TYPE_LABELS } from "@/lib/quote";
import { QuoteDetails } from "@/components/quote/quote-details";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "As Minhas Cotações" };
export const dynamic = "force-dynamic";

export default async function MyQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ enviado?: string; confirmado?: string; senha?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const quotes = await prisma.quoteRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });

  const notice = params.enviado
    ? `Pedido ${params.enviado} enviado. Vamos responder o mais breve possível.`
    : params.senha
      ? "Palavra-passe guardada. Já pode entrar com o seu email e palavra-passe."
      : params.confirmado
        ? "Email confirmado. Os seus pedidos estão abaixo."
        : null;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-900">As Minhas Cotações</h1>
        <Button href="/cotacao" size="sm">
          Novo pedido
        </Button>
      </div>

      {notice && (
        <p className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 size={16} className="shrink-0" />
          {notice}
        </p>
      )}
      {!user.hasPassword && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          A sua conta ainda não tem palavra-passe.{" "}
          <Link href="/definir-senha" className="font-semibold underline">
            Definir agora
          </Link>
        </p>
      )}

      {quotes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-ink-200 p-10 text-center">
          <FileQuestion size={32} className="text-ink-300" />
          <p className="text-sm text-ink-500">Ainda não fez nenhum pedido de cotação.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {quotes.map((q) => (
            <div key={q.id} className="rounded-lg border border-ink-100 bg-white p-5">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-ink-900">
                    {q.number} · {QUOTE_TYPE_LABELS[q.type]}
                  </p>
                  <p className="text-xs text-ink-500">
                    {formatDate(q.createdAt)}
                    {q.productName && ` · ${q.productName}`}
                  </p>
                </div>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", QUOTE_STATUS_STYLES[q.status])}>
                  {QUOTE_STATUS_LABELS[q.status]}
                </span>
              </div>
              <QuoteDetails type={q.type} details={q.details} description={q.description} images={q.images} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
