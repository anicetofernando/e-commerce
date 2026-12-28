import "server-only";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/data";
import { SERVICE_KEYS, type ServiceKey } from "@/lib/pages-content";
import { QUOTE_TYPE_LABELS } from "@/lib/quote";

/**
 * Every conversation is about something: a part, a service, an order or a quote.
 * The key goes in the address (`peca-<id>`, `servico-aluguer`, `encomenda-<number>`,
 * `cotacao-<number>`). Messages about a quote live with the quote itself.
 */
export type TopicKind = "peca" | "servico" | "encomenda" | "cotacao";
export const TOPIC_KIND_LABELS: Record<TopicKind, string> = { peca: "Peça", servico: "Serviço", encomenda: "Encomenda", cotacao: "Cotação" };
export type Topic = { key: string; kind: TopicKind; name: string; /** Page about it, for the customer. */ href: string; adminHref: string };

/** Messages written before conversations had a subject: they can be read, not continued. */
export const OLD_TOPIC = "geral";

export const topicKey = (kind: TopicKind, id: string) => `${kind}-${id}`;

export function splitTopicKey(key: string): { kind: TopicKind; id: string } | null {
  const m = /^(peca|servico|encomenda|cotacao)-([\w-]{1,80})$/.exec(key);
  return m ? { kind: m[1] as TopicKind, id: m[2] } : null;
}

/** What the key refers to, or null when it does not exist or belongs to another customer. */
export async function findTopic(key: string, userId: string): Promise<Topic | null> {
  const parts = splitTopicKey(key);
  if (!parts) return null;
  const { kind, id } = parts;
  if (kind === "peca") {
    const p = await prisma.product.findUnique({ where: { id }, select: { id: true, name: true, sku: true, slug: true } });
    return p && { key, kind, name: `${p.name} (${p.sku})`, href: `/produto/${p.slug}`, adminHref: `/admin/produtos/${p.id}` };
  }
  if (kind === "servico") {
    if (!(SERVICE_KEYS as string[]).includes(id)) return null;
    const { title } = (await getSiteSettings()).pagesContent.services.items[id as ServiceKey];
    return { key, kind, name: title, href: `/servicos/${id}`, adminHref: `/servicos/${id}` };
  }
  if (kind === "encomenda") {
    const o = await prisma.order.findUnique({ where: { orderNumber: id }, select: { id: true, userId: true } });
    return o && o.userId === userId ? { key, kind, name: id, href: `/conta/pedidos/${id}`, adminHref: `/admin/encomendas/${o.id}` } : null;
  }
  const q = await prisma.quoteRequest.findUnique({ where: { number: id }, select: { id: true, userId: true } });
  return q && q.userId === userId ? { key, kind, name: id, href: `/conta/cotacoes/${id}`, adminHref: `/admin/cotacoes/${q.id}` } : null;
}

export type Thread = {
  id: string;
  userId: string;
  customer: string;
  company: string | null;
  kind: TopicKind | null;
  name: string;
  href: string;
  adminHref: string;
  fromCompany: boolean;
  body: string;
  date: Date;
  /** Waiting to be read by the customer / by the company. */
  customerUnread: boolean;
  adminUnread: boolean;
};

/** Conversations, latest first: those of one customer, or of everybody. */
export async function getThreads(userId?: string): Promise<Thread[]> {
  const mine = userId ? { userId } : {};
  const [latest, unread, quotes] = await Promise.all([
    prisma.customerMessage.findMany({
      where: mine,
      distinct: ["userId", "topicKey"],
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { user: { select: { name: true, company: true } } },
    }),
    prisma.customerMessage.groupBy({ by: ["userId", "topicKey", "author"], where: { ...mine, isRead: false } }),
    prisma.quoteRequest.findMany({
      where: { ...(userId ? { userId } : { userId: { not: null } }), messages: { some: {} } },
      orderBy: { lastActivityAt: "desc" },
      take: 200,
      include: { user: { select: { name: true, company: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
  ]);
  const waiting = new Set(unread.map((u) => `${u.userId}|${u.topicKey}|${u.author}`));
  const threads = latest.map((m): Thread => {
    const key = m.topicKey || OLD_TOPIC;
    return {
      id: m.id,
      userId: m.userId,
      customer: m.user.name,
      company: m.user.company,
      kind: splitTopicKey(m.topicKey)?.kind ?? null,
      name: m.topicLabel || "Mensagens antigas",
      href: `/conta/mensagens?assunto=${key}`,
      adminHref: `/admin/conversas/${m.userId}?assunto=${key}`,
      fromCompany: m.author === "EMPRESA",
      body: m.body,
      date: m.createdAt,
      customerUnread: waiting.has(`${m.userId}|${m.topicKey}|EMPRESA`),
      adminUnread: waiting.has(`${m.userId}|${m.topicKey}|CLIENTE`),
    };
  });
  for (const q of quotes) {
    const m = q.messages[0];
    threads.push({
      id: q.id,
      userId: q.userId!,
      customer: q.user?.name ?? q.name,
      company: q.user?.company ?? q.company,
      kind: "cotacao",
      name: `${q.number} · ${q.productName || QUOTE_TYPE_LABELS[q.type]}`,
      href: `/conta/cotacoes/${q.number}`,
      adminHref: `/admin/cotacoes/${q.id}`,
      fromCompany: m.author === "EMPRESA",
      body: m.body,
      date: m.createdAt,
      customerUnread: q.customerUnread,
      adminUnread: q.adminUnread,
    });
  }
  return threads.sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** What a customer can start a conversation about, in groups for a list. */
export async function getTopicOptions(userId: string) {
  const [quotes, orders, { pagesContent }, products] = await Promise.all([
    prisma.quoteRequest.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30, select: { number: true, type: true, productName: true } }),
    prisma.order.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30, select: { orderNumber: true } }),
    getSiteSettings(),
    prisma.product.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, take: 500, select: { id: true, name: true, sku: true } }),
  ]);
  return [
    { label: "Cotações", options: quotes.map((q) => ({ value: topicKey("cotacao", q.number), label: `${q.number} · ${q.productName || QUOTE_TYPE_LABELS[q.type]}` })) },
    { label: "Encomendas", options: orders.map((o) => ({ value: topicKey("encomenda", o.orderNumber), label: o.orderNumber })) },
    { label: "Serviços", options: SERVICE_KEYS.map((k) => ({ value: topicKey("servico", k), label: pagesContent.services.items[k].title })) },
    { label: "Peças", options: products.map((p) => ({ value: topicKey("peca", p.id), label: `${p.name} (${p.sku})` })) },
  ].filter((g) => g.options.length > 0);
}
