import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { searchWords } from "@/lib/search-text";

const FROM = "áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ";
const TO = "aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn";

/**
 * Ids of the products with every word searched, in any order and with or
 * without accents: in the name, references, description, category, or the
 * brands and models they fit. Those with the words in the name come first.
 */
export async function findProductIds(q: string): Promise<string[]> {
  const words = searchWords(q);
  if (words.length === 0) return [];
  const patterns = words.map((w) => `%${w.replace(/[\\%_]/g, "\\$&")}%`);
  const all = Prisma.join(patterns.map((p) => Prisma.sql`t.hay LIKE ${p}`), " AND ");
  const named = Prisma.join(patterns.map((p) => Prisma.sql`t.title LIKE ${p}`), " AND ");
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT t.id FROM (
      SELECT p.id, p."isFeatured", lower(translate(p.name, ${FROM}, ${TO})) AS title, lower(translate(
        concat_ws(' ', p.name, p.sku, p."oemNumber", array_to_string(p."crossReferenceNumbers", ' '), p."shortDescription", p.description, c.name,
          (SELECT string_agg(b.name || ' ' || m.name, ' ')
             FROM "ProductCompatibility" pc
             JOIN "MachineModel" m ON m.id = pc."machineModelId"
             JOIN "Brand" b ON b.id = m."brandId"
            WHERE pc."productId" = p.id)),
        ${FROM}, ${TO})) AS hay
      FROM "Product" p JOIN "Category" c ON c.id = p."categoryId"
    ) t
    WHERE ${all}
    ORDER BY (${named}) DESC, t."isFeatured" DESC, t.title`;
  return rows.map((r) => r.id);
}
