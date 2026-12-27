import "server-only";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/data";
import type { AssistantFacts } from "@/lib/assistant-answer";
import { serviceFacts, siteKnowledge } from "@/lib/assistant-knowledge";
import { formatCurrency } from "@/lib/utils";

const TTL_MS = 60_000;
let cached: { at: number; facts: AssistantFacts } | null = null;

/** What the assistant knows, always from the live content of the site (kept for a minute). */
export async function getAssistantFacts(): Promise<AssistantFacts> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.facts;
  const settings = await getSiteSettings();
  // One at a time: the local database only takes one connection.
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } });
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    select: { name: true, slug: true, machineModels: { select: { id: true, name: true } } },
  });
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { sku: "asc" },
    select: {
      name: true, slug: true, sku: true, oemNumber: true, crossReferenceNumbers: true, condition: true, price: true, quoteOnly: true, stockQuantity: true,
      category: { select: { name: true } },
      compatibility: { select: { machineModelId: true } },
    },
  });
  const posts = await prisma.blogPost.findMany({ where: { publishedAt: { lte: new Date() } }, orderBy: { publishedAt: "desc" }, take: 30, select: { title: true, slug: true, excerpt: true, content: true } });
  const { faq, about } = settings.pagesContent;

  const facts: AssistantFacts = {
    company: settings.companyName,
    address: settings.address,
    phones: [settings.phonePrimary, settings.phoneSecondary].filter((p): p is string => Boolean(p)),
    whatsapp: settings.whatsapp,
    email: settings.email,
    hours: settings.hours,
    about: about.story[0] ?? "",
    quoteOnly: settings.quoteOnlyMode,
    services: serviceFacts(settings.pagesContent, settings.servicesContent),
    knowledge: siteKnowledge(settings.pagesContent, settings.servicesContent, posts),
    faq: faq.items,
    categories,
    brands: brands.map((b) => ({ name: b.name, slug: b.slug, models: b.machineModels })),
    products: products.map((p) => ({
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      oem: [p.oemNumber, ...p.crossReferenceNumbers].filter((r): r is string => Boolean(r)),
      category: p.category.name,
      condition: p.condition,
      price: settings.quoteOnlyMode || p.quoteOnly ? null : formatCurrency(Number(p.price)),
      available: p.stockQuantity > 0,
      models: p.compatibility.map((c) => c.machineModelId),
    })),
  };
  cached = { at: Date.now(), facts };
  return facts;
}
