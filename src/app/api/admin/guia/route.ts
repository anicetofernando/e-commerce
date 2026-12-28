import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { GUIDE_PDF } from "@/lib/admin-guide";

/** The guide of the panel in PDF, for administrators. */
export async function GET() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") return new Response("Só para administradores.", { status: 403 });
  const pdf = await readFile(path.join(process.cwd(), "guia", "guia-do-painel.pdf"));
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${GUIDE_PDF}"`, "Cache-Control": "private, no-store" },
  });
}
