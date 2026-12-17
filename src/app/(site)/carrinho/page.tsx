import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CartPageClient } from "@/components/cart/cart-page-client";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Carrinho de Compras" };

export const dynamic = "force-dynamic";

export default async function CarrinhoPage() {
  if ((await getSiteSettings()).quoteOnlyMode) redirect("/cotacao");
  return <CartPageClient />;
}
