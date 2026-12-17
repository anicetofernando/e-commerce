import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { VerifyCodeForm } from "@/components/auth/verify-code-form";
import { getPendingAccount } from "@/lib/pending-account";
import { resendQuoteCode, verifyQuoteCode } from "@/actions/quotes";

export const metadata: Metadata = { title: "Confirmar Pedido", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ConfirmQuotePage() {
  const pending = await getPendingAccount();

  return (
    <Container className="py-16">
      <div className="mx-auto flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center text-center">
        <MailCheck size={48} className="text-brand-600" />
        {pending ? (
          <>
            <h1 className="mt-4 text-2xl font-bold text-ink-900">Pedido enviado!</h1>
            <p className="mt-2 text-sm text-ink-600">
              Recebemos o pedido <strong className="text-ink-900">{pending.quoteNumber}</strong>. Para o confirmar,
              introduza o código de 6 dígitos que enviámos para <strong className="text-ink-900">{pending.email}</strong>.
              Assim fica também com acesso à sua área de cliente.
            </p>
            <VerifyCodeForm
              verifyAction={verifyQuoteCode}
              resendAction={resendQuoteCode}
              laterHref="/"
              laterLabel="Confirmar mais tarde"
            />
          </>
        ) : (
          <>
            <h1 className="mt-4 text-2xl font-bold text-ink-900">Confirmação expirada</h1>
            <p className="mt-2 text-sm text-ink-600">
              Este pedido de confirmação já não está ativo. Se já tem conta, entre para ver os seus pedidos.
            </p>
            <div className="mt-6 flex gap-4 text-sm font-semibold">
              <Link href="/entrar" className="text-brand-600 hover:underline">Entrar</Link>
              <Link href="/cotacao" className="text-brand-600 hover:underline">Novo pedido</Link>
            </div>
          </>
        )}
      </div>
    </Container>
  );
}
