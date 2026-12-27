export const CONSENT_COOKIE = "albimaq_cookies";
export type Consent = "todos" | "essenciais";
/** Event that opens the cookies notice again (footer link). */
export const OPEN_CONSENT = "albimaq:cookies";

/** Regions of Mozambique as given by Vercel (ISO 3166-2:MZ, without the country). */
export const REGION_PROVINCES = {
  MPM: "MAPUTO_CIDADE",
  L: "MAPUTO_PROVINCIA",
  G: "GAZA",
  I: "INHAMBANE",
  S: "SOFALA",
  B: "MANICA",
  T: "TETE",
  Q: "ZAMBEZIA",
  N: "NAMPULA",
  P: "CABO_DELGADO",
  A: "NIASSA",
} as const;
