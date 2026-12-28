/**
 * The two colours of the site that the panel can change. From each one the
 * whole family of light and dark tones is worked out, with the same steps as
 * the original palette in globals.css.
 */
const BRAND = { 50: "#fff4ed", 100: "#ffe6d5", 200: "#ffc9a8", 300: "#ffa470", 400: "#ff7a38", 500: "#f2600c", 600: "#e04a00", 700: "#b93900", 800: "#942f08", 900: "#7a2a0c", 950: "#421203" };
const INK = { 50: "#f4f6f9", 100: "#e6eaf1", 200: "#c9d2e0", 300: "#9fadc4", 400: "#6d7fa0", 500: "#4d5f82", 600: "#384a68", 700: "#2b3a54", 800: "#1a2436", 900: "#101826", 950: "#0a0f1a" };

export type Tones = Record<keyof typeof BRAND, string>;
/** An empty colour means the original one. */
export type SiteTheme = { brand: string; ink: string };

export const DEFAULT_COLORS: SiteTheme = { brand: BRAND[600], ink: INK[900] };
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export const HEX = /^#[0-9a-f]{6}$/;

/** What is stored, with anything that is not a colour thrown away: it ends up inside the page's styles. */
export function readTheme(value: unknown): SiteTheme {
  const stored = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const color = (key: keyof SiteTheme) => {
    const hex = String(stored[key] ?? "").toLowerCase();
    return HEX.test(hex) && hex !== DEFAULT_COLORS[key] ? hex : "";
  };
  return { brand: color("brand"), ink: color("ink") };
}

type Lch = { l: number; c: number; h: number };
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const channels = (hex: string) => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));

// OKLCH: a colour space where equal steps look equal (https://bottosson.github.io/posts/oklab/).
function toLch(hex: string): Lch {
  const [r, g, b] = channels(hex);
  const x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const p = 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z;
  const q = 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z;
  return { l: 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z, c: Math.hypot(p, q), h: Math.atan2(q, p) };
}

function toRgb({ l, c, h }: Lch) {
  const p = c * Math.cos(h);
  const q = c * Math.sin(h);
  const x = (l + 0.3963377774 * p + 0.2158037573 * q) ** 3;
  const y = (l - 0.1055613458 * p - 0.0638541728 * q) ** 3;
  const z = (l - 0.0894841775 * p - 1.291485548 * q) ** 3;
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
}

/** The nearest colour a screen can show: same tone, less vivid if needed. */
function toHex(color: Lch) {
  let { c } = color;
  let rgb = toRgb(color);
  while (c > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    c = Math.max(0, c - 0.002);
    rgb = toRgb({ ...color, c });
  }
  return `#${rgb
    .map((v) => Math.min(1, Math.max(0, v)))
    .map((v) => Math.round((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** How well two colours read against each other, from 1 to 21 (WCAG). */
export function contrast(a: string, b: string) {
  const light = (hex: string) => channels(hex).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0) + 0.05;
  const [x, y] = [light(a), light(b)];
  return Math.max(x, y) / Math.min(x, y);
}

/** The colour itself or, if white letters would not read on it, the nearest darker tone where they do. */
function readable(hex: string, least: number) {
  const color = toLch(hex);
  let out = hex;
  while (contrast(out, "#ffffff") < least && color.l > 0) {
    color.l -= 0.005;
    out = toHex(color);
  }
  return out;
}

const WHITE_ON_BRAND = contrast(BRAND[600], "#ffffff");
const WHITE_ON_INK = 12;

/** Tones of the main colour: buttons, links, menu bar. */
export function brandTones(hex: string): Tones {
  if (!hex) return BRAND;
  const main = readable(hex, WHITE_ON_BRAND);
  const chosen = toLch(main);
  const original = toLch(BRAND[600]);
  const tone = (step: (typeof STEPS)[number]) => {
    if (step === 600) return main;
    const from = toLch(BRAND[step]);
    let l = step < 600 ? 1 - ((1 - from.l) / (1 - original.l)) * (1 - chosen.l) : (from.l / original.l) * chosen.l;
    // Used for words and lines over the dark colour, and as pale backgrounds.
    if (step === 400) l = Math.max(l, 0.7);
    if (step === 300) l = Math.max(l, 0.78);
    if (step <= 200) l = Math.max(l, from.l - 0.01);
    return toHex({ l, c: from.c * (chosen.c / original.c), h: chosen.h });
  };
  return Object.fromEntries(STEPS.map((s) => [s, tone(s)])) as Tones;
}

/** Tones of the dark colour: footer, dark bands, titles and greys. */
export function inkTones(hex: string): Tones {
  if (!hex) return INK;
  const main = readable(hex, WHITE_ON_INK);
  const chosen = toLch(main);
  const original = toLch(INK[900]);
  // Greys stay greys: a hint of the colour, never more than in the original ones.
  const vivid = Math.min(chosen.c / original.c, 0.7);
  const tone = (step: (typeof STEPS)[number]) => {
    if (step === 900) return main;
    const from = toLch(INK[step]);
    const l = step === 950 ? chosen.l * (from.l / original.l) : step === 800 ? Math.max(from.l, chosen.l + 0.04) : from.l;
    return toHex({ l, c: step > 900 ? chosen.c * 0.8 : from.c * vivid, h: chosen.h });
  };
  return Object.fromEntries(STEPS.map((s) => [s, tone(s)])) as Tones;
}

/** The changed tones as CSS variables, over the ones of globals.css; with `all`, the unchanged ones too. */
export function themeVariables(theme: SiteTheme, all = false): Record<string, string> {
  const family = (name: string, tones: Tones) => STEPS.map((s) => [`--color-${name}-${s}`, tones[s]]);
  return Object.fromEntries([...(all || theme.brand ? family("brand", brandTones(theme.brand)) : []), ...(all || theme.ink ? family("ink", inkTones(theme.ink)) : [])]);
}

/** Emails are written with the original colours; this puts the chosen ones in their place. */
export function paintEmail(html: string, theme: SiteTheme) {
  const brand = brandTones(theme.brand);
  const ink = inkTones(theme.ink);
  const swap: Record<string, string> = { [BRAND[600]]: brand[600], [BRAND[50]]: brand[50], "#ff8a4c": theme.brand ? brand[400] : "#ff8a4c", [INK[900]]: ink[900], [INK[500]]: ink[500] };
  return html.replace(/#(?:e04a00|fff4ed|ff8a4c|101826|4d5f82)\b/g, (c) => swap[c]);
}
