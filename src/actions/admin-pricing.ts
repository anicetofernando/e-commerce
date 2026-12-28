"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { readPricingDoc } from "@/lib/pricing-doc";

export type PricingSaveResult = { message?: string; error?: string } | undefined;

export async function savePricingTable(sent: unknown): Promise<{ message?: string; error?: string }> {
  await requireAdmin();

  if (typeof sent !== "object" || sent === null || (sent as { v?: unknown }).v !== 2) {
    return { error: "Não foi possível guardar. Recarregue a página e tente de novo." };
  }
  // Only what the table knows is kept, with every text trimmed to its limit.
  const data = readPricingDoc(sent);

  await prisma.pricingTable.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", data },
    update: { data },
  });

  revalidatePath("/admin/precos");
  return { message: "Tabela de preços guardada." };
}
