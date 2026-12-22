import type { QuoteStatus, QuoteType } from "@/generated/prisma/enums";

export type QuoteFieldKind = "text" | "number" | "date" | "select";

export type QuoteField = {
  name: string;
  label: string;
  kind: QuoteFieldKind;
  placeholder?: string;
  options?: string[];
};

export const QUOTE_TYPES: { value: QuoteType; label: string; hint: string }[] = [
  { value: "VENDA", label: "Compra de peças", hint: "Preço de uma peça ou equipamento" },
  { value: "ALUGUER", label: "Aluguer de equipamento", hint: "Máquinas para a sua obra" },
  { value: "REPARACAO", label: "Reparação", hint: "Equipamento avariado" },
  { value: "MANUTENCAO", label: "Manutenção", hint: "Revisões e planos de manutenção" },
  { value: "TRANSPORTE", label: "Transporte de equipamento", hint: "Mover máquinas entre obras" },
];

export const QUOTE_TYPE_LABELS = Object.fromEntries(QUOTE_TYPES.map((t) => [t.value, t.label])) as Record<
  QuoteType,
  string
>;

/** Labels in the admin panel. */
export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  NOVA: "Nova",
  EM_ANALISE: "Em análise",
  RESPONDIDA: "Cotação enviada",
  ACEITE: "Aceite",
  RECUSADA: "Recusada",
  FECHADA: "Concluída",
};

/** The same statuses, as the customer reads them. */
export const QUOTE_STATUS_CUSTOMER_LABELS: Record<QuoteStatus, string> = {
  NOVA: "Enviado",
  EM_ANALISE: "Em análise",
  RESPONDIDA: "Cotação recebida",
  ACEITE: "Aceite",
  RECUSADA: "Recusada",
  FECHADA: "Concluída",
};

/** Steps of the customer's progress bar; a declined request stops at step 4. */
export const QUOTE_PROGRESS: { status: QuoteStatus; label: string }[] = [
  { status: "NOVA", label: "Enviado" },
  { status: "EM_ANALISE", label: "Em análise" },
  { status: "RESPONDIDA", label: "Cotação recebida" },
  { status: "ACEITE", label: "Aceite" },
  { status: "FECHADA", label: "Concluída" },
];

export function quoteProgressIndex(status: QuoteStatus) {
  if (status === "RECUSADA") return 3;
  return QUOTE_PROGRESS.findIndex((s) => s.status === status);
}

export const QUOTE_STATUS_STYLES: Record<QuoteStatus, string> = {
  NOVA: "bg-brand-50 text-brand-700 ring-brand-600/20",
  EM_ANALISE: "bg-amber-50 text-amber-700 ring-amber-600/20",
  RESPONDIDA: "bg-blue-50 text-blue-700 ring-blue-600/20",
  ACEITE: "bg-green-50 text-green-700 ring-green-600/20",
  RECUSADA: "bg-red-50 text-red-700 ring-red-600/20",
  FECHADA: "bg-ink-100 text-ink-600 ring-ink-500/20",
};

/** Extra, optional questions shown for each kind of request. */
export const QUOTE_FIELDS: Record<QuoteType, QuoteField[]> = {
  VENDA: [
    { name: "quantidade", label: "Quantidade", kind: "number", placeholder: "1" },
    { name: "marcaModelo", label: "Marca e modelo da máquina", kind: "text", placeholder: "Ex.: Caterpillar 320D" },
    { name: "numeroSerie", label: "Número de série da máquina", kind: "text" },
    { name: "referencia", label: "Referência OEM da peça", kind: "text" },
  ],
  ALUGUER: [
    { name: "equipamento", label: "Equipamento pretendido", kind: "text", placeholder: "Ex.: Escavadora de 20 toneladas" },
    { name: "dataInicio", label: "Data de início", kind: "date" },
    { name: "duracao", label: "Duração", kind: "text", placeholder: "Ex.: 2 semanas" },
    { name: "local", label: "Local da obra", kind: "text", placeholder: "Cidade / província" },
    { name: "operador", label: "Com operador?", kind: "select", options: ["Sim", "Não", "Indiferente"] },
  ],
  REPARACAO: [
    { name: "equipamento", label: "Equipamento (marca e modelo)", kind: "text", placeholder: "Ex.: JCB 3CX" },
    { name: "numeroSerie", label: "Número de série", kind: "text" },
    { name: "local", label: "Onde está o equipamento", kind: "text", placeholder: "Cidade / província" },
    { name: "urgencia", label: "Urgência", kind: "select", options: ["Normal", "Urgente", "Máquina parada"] },
  ],
  MANUTENCAO: [
    { name: "equipamento", label: "Equipamento (marca e modelo)", kind: "text" },
    { name: "horas", label: "Horas de trabalho da máquina", kind: "number" },
    { name: "tipoManutencao", label: "Tipo de manutenção", kind: "select", options: ["Preventiva", "Corretiva", "Plano periódico"] },
    { name: "local", label: "Onde está o equipamento", kind: "text", placeholder: "Cidade / província" },
  ],
  TRANSPORTE: [
    { name: "equipamento", label: "Equipamento a transportar", kind: "text" },
    { name: "peso", label: "Peso aproximado", kind: "text", placeholder: "Ex.: 22 toneladas" },
    { name: "origem", label: "Origem", kind: "text" },
    { name: "destino", label: "Destino", kind: "text" },
    { name: "data", label: "Data pretendida", kind: "date" },
  ],
};

export const MAX_QUOTE_IMAGES = 5;
const MAX_DETAIL_LENGTH = 200;

export function isQuoteType(value: unknown): value is QuoteType {
  return typeof value === "string" && QUOTE_TYPES.some((t) => t.value === value);
}

/**
 * Keeps only the questions defined for this type, trimmed and length-limited;
 * select answers must be one of the listed options. Empty answers are dropped.
 */
export function sanitizeQuoteDetails(type: QuoteType, raw: Record<string, unknown>): Record<string, string> {
  const details: Record<string, string> = {};
  for (const field of QUOTE_FIELDS[type]) {
    const value = raw[field.name];
    if (typeof value !== "string") continue;
    const trimmed = value.trim().slice(0, MAX_DETAIL_LENGTH);
    if (!trimmed) continue;
    if (field.kind === "select" && !field.options?.includes(trimmed)) continue;
    if (field.kind === "number" && !/^\d{1,9}$/.test(trimmed)) continue;
    if (field.kind === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) continue;
    details[field.name] = trimmed;
  }
  return details;
}

/** Label/answer pairs for showing a request's details (admin, emails, account). */
export function describeQuoteDetails(type: QuoteType, details: unknown): { label: string; value: string }[] {
  const record = details && typeof details === "object" ? (details as Record<string, unknown>) : {};
  return QUOTE_FIELDS[type]
    .filter((f) => typeof record[f.name] === "string" && record[f.name])
    .map((f) => ({ label: f.label, value: String(record[f.name]) }));
}

export function generateQuoteNumber() {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `COT-${year}-${random}`;
}

export type OfferItem = { description: string; quantity: number; unitPrice: number };
export const MAX_OFFER_ITEMS = 30;

/**
 * Lines of a quotation as typed in the admin panel: each needs a description,
 * a quantity above 0 and a price of 0 or more. Returns the clean lines and
 * the total (rounded to cents), or an error message.
 */
export function parseOfferItems(raw: unknown): { items: OfferItem[]; total: number } | { error: string } {
  let list: unknown = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      return { error: "Linhas da cotação inválidas." };
    }
  }
  if (!Array.isArray(list) || list.length === 0) return { error: "Adicione pelo menos uma linha à cotação." };
  if (list.length > MAX_OFFER_ITEMS) return { error: `No máximo ${MAX_OFFER_ITEMS} linhas.` };

  const items: OfferItem[] = [];
  for (const [i, row] of list.entries()) {
    const r = (row ?? {}) as Record<string, unknown>;
    const description = String(r.description ?? "").trim().slice(0, 300);
    const quantity = Number(r.quantity);
    const unitPrice = Number(r.unitPrice);
    if (!description) return { error: `Linha ${i + 1}: falta a descrição.` };
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 1_000_000) return { error: `Linha ${i + 1}: quantidade inválida.` };
    if (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 1_000_000_000) return { error: `Linha ${i + 1}: preço inválido.` };
    items.push({ description, quantity: roundCents(quantity), unitPrice: roundCents(unitPrice) });
  }
  return { items, total: offerTotal(items) };
}

export function offerTotal(items: OfferItem[]) {
  return roundCents(items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0));
}

function roundCents(n: number) {
  return Math.round(n * 100) / 100;
}

/** Items stored as JSON, read back safely for display. */
export function readOfferItems(json: unknown): OfferItem[] {
  if (!Array.isArray(json)) return [];
  return json.map((r) => ({
    description: String((r as OfferItem)?.description ?? ""),
    quantity: Number((r as OfferItem)?.quantity) || 0,
    unitPrice: Number((r as OfferItem)?.unitPrice) || 0,
  }));
}

/** A quotation stays acceptable until the end of its "valid until" day (plus a day of grace). */
export function isOfferExpired(validUntil: Date | null, now: number = Date.now()) {
  return Boolean(validUntil && validUntil.getTime() < now - 24 * 3600 * 1000);
}

/** Default validity for a new quotation: 15 days from today, as yyyy-mm-dd. */
export function defaultOfferValidity(now: number = Date.now()) {
  return new Date(now + 15 * 24 * 3600 * 1000).toISOString().slice(0, 10);
}
