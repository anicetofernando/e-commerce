/** Company figures shown on the home page and the About page, edited in admin/definicoes. */
export type HomeStat = { value: number; suffix: string; label: string };

export const HOME_STATS_COUNT = 4;

export const DEFAULT_HOME_STATS: HomeStat[] = [
  { value: 15, suffix: "+", label: "Anos de experiência" },
  { value: 300, suffix: "+", label: "Empresas servidas" },
  { value: 11, suffix: "", label: "Províncias com entrega" },
  { value: 2000, suffix: "+", label: "Peças em catálogo" },
];

export const DEFAULT_FOOTER_ABOUT =
  "A Albimaq fornece peças, aluguer, transporte, manutenção e reparação de máquinas de construção e equipamento industrial em todo Moçambique.";

/** Stored stats, or the defaults while nothing was saved yet. Rows without a label are dropped. */
export function readHomeStats(raw: unknown): HomeStat[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_HOME_STATS;
  const stats = raw
    .filter((s): s is Record<string, unknown> => typeof s === "object" && s !== null)
    .map((s) => ({
      value: Math.max(0, Math.round(Number(s.value) || 0)),
      suffix: typeof s.suffix === "string" ? s.suffix.slice(0, 4) : "",
      label: typeof s.label === "string" ? s.label.trim().slice(0, 60) : "",
    }))
    .filter((s) => s.label);
  return stats.length > 0 ? stats : DEFAULT_HOME_STATS;
}

/** "2000" → "2.000", the way figures are written in Mozambique. */
export function formatStatNumber(n: number) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
