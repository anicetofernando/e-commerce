import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { QuoteForm } from "@/components/quote/quote-form";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isQuoteType } from "@/lib/quote";
import { uploadsAvailable } from "@/lib/uploads";

export const metadata: Metadata = {
  title: "Pedir Cotação",
  description: "Peça o preço de peças, aluguer, reparação, manutenção ou transporte de equipamento pesado.",
};
export const dynamic = "force-dynamic";

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ produto?: string; tipo?: string }> }) {
  const { produto, tipo } = await searchParams;
  const [user, product] = await Promise.all([
    getCurrentUser(),
    produto
      ? prisma.product.findFirst({
          where: { slug: produto, isActive: true },
          select: { slug: true, name: true, images: { take: 1, orderBy: { position: "asc" }, select: { url: true } } },
        })
      : null,
  ]);
  const initialType = isQuoteType(tipo?.toUpperCase()) ? (tipo!.toUpperCase() as Parameters<typeof QuoteForm>[0]["initialType"]) : "VENDA";

  return (
    <div>
      <div className="bg-ink-900 py-12">
        <Container>
          <p className="mb-2 text-xs font-bold tracking-widest text-brand-400 uppercase">Resposta rápida</p>
          <h1 className="text-3xl font-black text-white sm:text-4xl">Pedir Cotação</h1>
          <p className="mt-3 max-w-xl text-sm text-ink-300">
            Diga-nos o que precisa e enviamos-lhe o preço. Peças, aluguer, reparação, manutenção ou transporte de equipamento.
          </p>
        </Container>
      </div>
      <Container className="max-w-3xl py-10">
        <QuoteForm
          initialType={initialType}
          signedIn={Boolean(user)}
          photosEnabled={uploadsAvailable()}
          product={product ? { slug: product.slug, name: product.name, image: product.images[0]?.url ?? null } : null}
          defaults={{
            name: user?.name,
            email: user?.email,
            phone: user?.phone ?? undefined,
            company: user?.company ?? undefined,
          }}
        />
      </Container>
    </div>
  );
}
