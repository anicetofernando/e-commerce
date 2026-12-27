/** Icons the admin can choose for the "Como trabalhamos" and workshop cards. */
export const ICON_LABELS = {
  qualidade: "Selo de qualidade",
  logistica: "Camião",
  tecnica: "Chave de oficina",
  parceria: "Aperto de mão",
  relogio: "Relógio",
  equipa: "Equipa",
  seguranca: "Escudo",
  engrenagem: "Engrenagem",
  electricidade: "Electricidade",
  soldadura: "Fogo / soldadura",
  pintura: "Rolo de pintura",
  hidraulica: "Gota / hidráulica",
  pneus: "Pneu",
  diagnostico: "Diagnóstico",
} as const;
export type IconKey = keyof typeof ICON_LABELS;
export const isIconKey = (v: unknown): v is IconKey => typeof v === "string" && Object.hasOwn(ICON_LABELS, v);
