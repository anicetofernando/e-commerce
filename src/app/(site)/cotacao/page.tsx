import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { QuoteForm } from "@/components/quote/quote-form";
import { getSiteSettings } from "@/lib/data";
import { itemSlug } from "@/lib/services-content";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isQuoteType } from "@/lib/quote";
import { uploadsAvailable } from "@/lib/uploads";
import { PROVINCE_OPTIONS } from "@/lib/constants";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return {
  title: tr("Pedir Cotação"),
  description: tr("Peça o preço de peças, aluguer, reparação, manutenção ou transporte de equipamento pesado."),
};
}
export const dynamic = "force-dynamic";

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ produto?: string; tipo?: string; item?: string }> }) {
  const tr = await getT();
  const { produto, tipo, item } = await searchParams;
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

  // Machine, transport vehicle or workshop trade the customer clicked on.
  const { servicesContent } = await getSiteSettings();
  const pick = <T extends { name: string }>(list: T[]) => list.find((i) => itemSlug(i) === item);
  const machine = initialType === "ALUGUER" ? pick(servicesContent.machines) : undefined;
  const transport = initialType === "TRANSPORTE" ? pick(servicesContent.transport) : undefined;
  const trade = initialType === "REPARACAO" ? pick(servicesContent.trades) : undefined;
  const chosen = machine ?? transport ?? trade;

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
      <PageHeader title={tr("Pedir Cotação")} intro={tr("Diga-nos o que precisa e enviamos-lhe o preço por email.")} />
      <Container className="max-w-3xl py-10">
        <QuoteForm
          initialType={initialType}
          chosen={
            chosen
              ? {
                  name: chosen.name,
                  note: "capacity" in chosen ? chosen.capacity : "",
                  image: "image" in chosen ? chosen.image || null : null,
                  equipment: Boolean(machine),
                }
              : null
          }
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
