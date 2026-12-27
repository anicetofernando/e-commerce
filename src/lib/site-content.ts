/** Company figures shown on the home page and the About page, edited in admin/definicoes. */
export type HomeStat = {
  /** Typed by hand; shown unless the figure is automatic. */
  value: number;
  suffix: string;
  label: string;
  /** What the system can count for this figure. */
  source: StatSource | "";
  auto: boolean;
};

export const STAT_SOURCES = {
  anos: "Anos da empresa",
  empresas: "Empresas servidas",
  provincias: "Províncias dos clientes",
  pecas: "Peças em catálogo",
} as const;
export type StatSource = keyof typeof STAT_SOURCES;
/** What the system counts today; null when it cannot tell (no founding year). */
export type SystemFigures = Record<StatSource, number | null>;
const isSource = (v: unknown): v is StatSource => typeof v === "string" && Object.hasOwn(STAT_SOURCES, v);

export const HOME_STATS_COUNT = 4;

export const DEFAULT_HOME_STATS: HomeStat[] = [
  { value: 15, suffix: "+", label: "Anos de experiência", source: "anos", auto: true },
  { value: 300, suffix: "+", label: "Empresas servidas", source: "empresas", auto: true },
  { value: 11, suffix: "", label: "Províncias com entrega", source: "provincias", auto: false },
  { value: 2000, suffix: "+", label: "Peças em catálogo", source: "pecas", auto: true },
];

export const DEFAULT_FOOTER_ABOUT =
  "A Albimaq fornece peças, aluguer, transporte, manutenção e reparação de máquinas de construção e equipamento industrial em todo Moçambique.";

/** Stored stats, or the defaults while nothing was saved yet. Rows without a label are dropped. */
export function readHomeStats(raw: unknown): HomeStat[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_HOME_STATS;
  const stats = raw
    .filter((s): s is Record<string, unknown> => typeof s === "object" && s !== null)
    .map((s) => ({
      ...readSource(s),
      value: Math.max(0, Math.round(Number(s.value) || 0)),
      suffix: typeof s.suffix === "string" ? s.suffix.slice(0, 4) : "",
      label: typeof s.label === "string" ? s.label.trim().slice(0, 60) : "",
    }))
    .filter((s) => s.label);
  return stats.length > 0 ? stats : DEFAULT_HOME_STATS;
}

/** Rows saved before figures could be automatic get the source of the original row with that label. */
function readSource(s: Record<string, unknown>): Pick<HomeStat, "source" | "auto"> {
  if ("source" in s) return { source: isSource(s.source) ? s.source : "", auto: s.auto === true && isSource(s.source) };
  const original = DEFAULT_HOME_STATS.find((d) => d.label === s.label);
  return { source: original?.source ?? "", auto: original?.auto ?? false };
}

/** Figures as shown: counted by the system when automatic (and known), typed by hand otherwise. */
export function resolveStats(stats: HomeStat[], figures: SystemFigures) {
  return stats.map((s) => {
    const counted = s.auto && s.source ? figures[s.source] : null;
    return counted === null ? { value: s.value, suffix: s.suffix, label: s.label } : { value: counted, suffix: "", label: s.label };
  });
}

export const yearsSince = (foundedYear: number, now = new Date()) => (foundedYear > 0 ? Math.max(0, now.getFullYear() - foundedYear) : null);

/** Distinct companies, whatever the capitals, accents and spaces they were typed with. */
export const countCompanies = (names: (string | null)[]) =>
  new Set(names.map((n) => (n ?? "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "").replace(/(lda|limitada|sa)$/, "")).filter(Boolean)).size;

/** "2000" → "2.000", the way figures are written in Mozambique. */
export function formatStatNumber(n: number) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
