import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPricingDoc } from "@/lib/admin-data";
import { generatePricingPdf } from "@/lib/pricing-pdf";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireAdmin();
  const pdfBytes = await generatePricingPdf(await getPricingDoc());

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="tabela-precos-albimaq.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
