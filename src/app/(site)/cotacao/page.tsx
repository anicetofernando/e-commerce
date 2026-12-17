import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { QuoteForm } from "@/components/quote/quote-form";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isQuoteType } from "@/lib/quote";
import { uploadsAvailable } from "@/lib/uploads";
import { PROVINCE_OPTIONS } from "@/lib/constants";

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
  const upper = tipo?.toUpperCase();
  // From a product the service is "parts"; otherwise the customer picks it.
  const initialType = isQuoteType(upper) ? upper : product ? "VENDA" : null;

  // Signed in: start from the account's details and its default address
  // (or the last quote's), all editable for this request.
  const [address, lastQuote] = user
    ? await Promise.all([
        prisma.address.findFirst({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
        prisma.quoteRequest.findFirst({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          select: { phone: true, company: true, taxId: true, province: true, city: true, address: true },
        }),
      ])
    : [null, null];
  const street = address ? [address.neighborhood, address.street, address.reference].filter(Boolean).join(", ") : null;

  return (
    <div>
      <div className="bg-ink-900 py-8">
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
          provinces={PROVINCE_OPTIONS}
          defaults={{
            name: user?.name,
            email: user?.email,
            phone: user?.phone ?? address?.phone ?? lastQuote?.phone ?? undefined,
            company: user?.company ?? lastQuote?.company ?? undefined,
            taxId: user?.taxId ?? lastQuote?.taxId ?? undefined,
            province: address?.province ?? lastQuote?.province ?? undefined,
            city: address?.city ?? lastQuote?.city ?? undefined,
            address: street ?? lastQuote?.address ?? undefined,
          }}
        />
      </Container>
    </div>
  );
}
