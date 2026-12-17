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

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  NOVA: "Nova",
  EM_ANALISE: "Em análise",
  RESPONDIDA: "Respondida",
  ACEITE: "Aceite",
  RECUSADA: "Recusada",
  FECHADA: "Fechada",
};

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
