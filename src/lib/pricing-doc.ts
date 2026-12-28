import {
  EQUIPMENT_TABLES,
  LABOR_TABLES,
  EQ_GROUPS,
  EQ_NODIESEL,
  EQ_ROW0_TOP,
  EQ_ROW_H,
  EQ_GRID_COLOR,
  LB_ACCENT_X_LEFT,
  LB_ACCENT_X_RIGHT,
  LB_DIVIDER_X,
  LB_GRID_COLOR,
  LB_HLINE_LEFT_X1,
  LB_HLINE_RIGHT_X0,
  LB_LABEL_X0_LEFT,
  LB_PAIR1_ROW_H,
  LB_PAIR1_TOP,
  LB_PAIR2_RIGHT_ROW_H,
  LB_PAIR2_RIGHT_TOP,
  LB_PAIR2_ROW_H,
  LB_PAIR2_TOP,
  LB_RIGHT_X0,
  LB_TIRE_ROW_H,
  LB_VALUE_X1_RIGHT,
  type BoxRect,
  type RGB,
} from "./pricing-data";
import { computeRow, fmt2, parseLenient } from "./pricing-calc";

/**
 * The price table as the company edits it: rows can be added, moved and
 * removed. Pages are worked out here, once, for both the editor and the PDF:
 * when a sheet is full the rows go on to another sheet with the same artwork.
 * All positions are in pixels of the 2526×1786 sheet.
 */

export type EqRow = {
  equip: string;
  /** null = shares the service cell of the row above */
  service: string | null;
  sem: string;
  /** Off for equipment that uses no fuel: `com` is then printed as written. */
  diesel: boolean;
  /** Figures of the printed sheet, kept so an unedited row shows exactly them. Empty on new rows. */
  semBase: string;
  com: string;
  total: string;
};
export type EqGroup = { un: string; hours: string; hoursBase: string; rows: EqRow[] };
export type LbRow = { label: string; value: string };
export const LB_BLOCKS = ["labor", "tire", "extra", "forklift"] as const;
export type LbBlock = (typeof LB_BLOCKS)[number];
export type LbTable = Record<LbBlock, LbRow[]>;
export type PricingDoc = {
  v: 2;
  diesel: string;
  fx: string;
  eq: Record<string, EqGroup[]>;
  lb: Record<string, LbTable>;
};

export const DIESEL_ORIG = "30";
export const PRICING_LIMITS = { text: 120, rows: 300 } as const;

// ---------------------------------------------------------------- reading

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").slice(0, PRICING_LIMITS.text) : "");
const list = (v: unknown) => (Array.isArray(v) ? v.filter(isObj).slice(0, PRICING_LIMITS.rows) : []);

/** Spelling mistakes of the printed sheets, put right also where they were already saved. */
const CORRECTED: Record<string, string> = {
  "Front Loadt CAT950G": "Front Loader CAT950G",
  "COMPRESSOR AIR (8Bars)": "AIR COMPRESSOR (8 Bar)",
  "COMPRESSOR DE AIR (8Bars)": "COMPRESSOR DE AR (8 Bar)",
  "HAMMERS BREAKERS": "BREAKER HAMMERS",
  "Electrecista Auto": "Electricista Auto",
  Locksmith: "Metalworker",
  "Auto Painter/Hatter": "Auto Painter/Panel Beater",
  "Travel fee within from the city of Beira": "Travel fee within the city of Beira",
};

/** The printed sheet, with the values typed over it before rows could be added. */
function fromPrintedSheet(typed: Obj): PricingDoc {
  const get = (key: string, original: string) => {
    const text = (typeof typed[key] === "string" ? (typed[key] as string) : original).replace(/\s+/g, " ");
    return CORRECTED[text] ?? text;
  };
  const doc: PricingDoc = { v: 2, diesel: get("shared-diesel", DIESEL_ORIG), fx: get("shared-fx", ""), eq: {}, lb: {} };

  for (const { prefix, rows, unLabels } of EQUIPMENT_TABLES) {
    doc.eq[prefix] = EQ_GROUPS.map(([start, span], g) => {
      const hoursBase = /^(Day|Dia)$/.test(unLabels[g]) ? "1" : "8";
      return {
        un: get(`${prefix}-h${g + 1}-un`, unLabels[g]),
        hours: get(`${prefix}-h${g + 1}-hours`, hoursBase),
        hoursBase,
        rows: rows.slice(start, start + span).map((row, k) => {
          const i = start + k;
          return {
            equip: get(`${prefix}-r${i}-equip`, row.equip),
            service: row.service === null ? null : get(`${prefix}-r${i}-service`, row.service),
            sem: get(`${prefix}-r${i}-sem`, row.sem),
            diesel: !EQ_NODIESEL.has(i),
            semBase: row.sem,
            com: row.com ?? "",
            total: row.total,
          };
        }),
      };
    });
  }
  for (const { prefix, blocks } of LABOR_TABLES) {
    doc.lb[prefix] = Object.fromEntries(
      LB_BLOCKS.map((name) => [
        name,
        blocks[name].map((item, i) => ({
          label: get(`${prefix}-${name}-${i}-lbl`, item.label),
          value: get(`${prefix}-${name}-${i}-val`, item.value),
        })),
      ]),
    ) as LbTable;
  }
  return doc;
}

/** Saved table, every field checked. Values saved by the earlier editor are kept. */
export function readPricingDoc(raw: unknown): PricingDoc {
  const r = isObj(raw) ? raw : {};
  if (r.v !== 2) return fromPrintedSheet(r);

  const printed = fromPrintedSheet({});
  const eq = isObj(r.eq) ? r.eq : {};
  const lb = isObj(r.lb) ? r.lb : {};
  const doc: PricingDoc = { v: 2, diesel: str(r.diesel) || DIESEL_ORIG, fx: tidyPrice(str(r.fx)), eq: {}, lb: {} };

  for (const { prefix } of EQUIPMENT_TABLES) {
    if (!Array.isArray(eq[prefix])) {
      doc.eq[prefix] = printed.eq[prefix];
      continue;
    }
    doc.eq[prefix] = list(eq[prefix])
      .map((g) => ({
        un: str(g.un),
        hours: str(g.hours),
        hoursBase: str(g.hoursBase),
        rows: list(g.rows).map((row, i) => ({
          equip: str(row.equip),
          service: row.service === null && i > 0 ? null : str(row.service),
          sem: tidyPrice(str(row.sem)),
          diesel: row.diesel !== false,
          semBase: str(row.semBase),
          com: str(row.com),
          total: str(row.total),
        })),
      }))
      .filter((g) => g.rows.length > 0);
  }
  for (const { prefix } of LABOR_TABLES) {
    const t = isObj(lb[prefix]) ? (lb[prefix] as Obj) : null;
    doc.lb[prefix] = t
      ? (Object.fromEntries(LB_BLOCKS.map((n) => [n, list(t[n]).map((x) => ({ label: str(x.label), value: tidyPrice(str(x.value)) }))])) as LbTable)
      : printed.lb[prefix];
  }
  return doc;
}

// ---------------------------------------------------------------- figures

export function rowFigures(row: EqRow, group: EqGroup, diesel: string) {
  // No figure to work from yet, or words such as "Sob consulta".
  if (row.sem !== row.semBase && !isPrice(row.sem)) return { com: "", total: "", totalNum: 0 };
  if (!row.sem && !row.total) return { com: "", total: "", totalNum: 0 };
  const { com, total, totalNum } = computeRow({
    sem: row.sem,
    semOrig: row.semBase,
    comOrig: row.diesel ? row.com : null,
    totalOrig: row.total,
    hours: group.hours,
    hoursOrig: group.hoursBase,
    dieselPct: parseLenient(diesel),
    dieselChanged: diesel !== DIESEL_ORIG || !row.com || row.com === "-",
    hoursChanged: group.hours !== group.hoursBase || !row.total,
    noDiesel: !row.diesel,
  });
  return { com: row.diesel ? (com ?? "") : row.com, total, totalNum };
}

const isPrice = (value: string) => /\d/.test(value) && /^[\d.,\s]+$/.test(value);

/** "28,75 USD"; a dash or wording such as "Sob consulta" goes without the currency. */
export function withUnit(value: string, unit: string) {
  return isPrice(value) ? `${tidyPrice(value)} ${unit}` : value;
}

/** "1500.5" becomes "1.500,50"; words are left as written. */
export function tidyPrice(value: string) {
  return isPrice(value) ? fmt2(parseLenient(value)) : value.trim();
}

export function mznText(totalNum: number, fx: string) {
  const rate = parseLenient(fx);
  return rate > 0 && totalNum > 0 ? `${fmt2(totalNum * rate)} MZN` : "";
}

// ---------------------------------------------------------------- artwork

export type Line = { x0: number; y0: number; x1: number; y1: number; color: RGB; width: number };
export type Fill = BoxRect & { color: RGB };
export type Art = { fills: Fill[]; lines: Line[] };

export const SHEET_YELLOW: RGB = [255, 192, 0];
const SHEET_ORANGE: RGB = [255, 102, 0];
const WHITE: RGB = [251, 251, 251];
export const PAGE_MARK: BoxRect = { left: 2100, top: 1712, width: 376, height: 44 };

// ---------------------------------------------------------------- equipment

export const EQ_ROWS_PER_PAGE = 17;
/** Column edges, on the lines of the printed heading: equipment, service, unit, hours, price, with diesel, total. */
export const EQ_X = [30, 604, 1011, 1111, 1288, 1659, 2038, 2486];

export type EqPage = {
  rows: { g: number; r: number; slot: number }[];
  groups: { g: number; start: number; span: number }[];
  services: { g: number; r: number; start: number; span: number }[];
};

export function eqCell(slot: number, span: number, col: number): BoxRect {
  return { left: EQ_X[col], top: EQ_ROW0_TOP + slot * EQ_ROW_H, width: EQ_X[col + 1] - EQ_X[col], height: EQ_ROW_H * span };
}

export function paginateEquipment(groups: EqGroup[]): EqPage[] {
  const pages: EqPage[] = [{ rows: [], groups: [], services: [] }];
  groups.forEach((group, g) => {
    let head = 0; // row whose service is being shown
    group.rows.forEach((row, r) => {
      let page = pages[pages.length - 1];
      if (page.rows.length === EQ_ROWS_PER_PAGE) pages.push((page = { rows: [], groups: [], services: [] }));
      const slot = page.rows.length;
      page.rows.push({ g, r, slot });

      const current = page.groups[page.groups.length - 1];
      if (current?.g === g) current.span++;
      else page.groups.push({ g, start: slot, span: 1 });

      if (row.service !== null || r === 0) head = r;
      const above = page.services[page.services.length - 1];
      if (row.service === null && above?.g === g && above.r === head) above.span++;
      else page.services.push({ g, r: head, start: slot, span: 1 });
    });
  });
  return pages;
}

export function equipmentArt(page: EqPage): Art {
  const n = page.rows.length;
  const top = EQ_ROW0_TOP;
  const bottom = top + n * EQ_ROW_H;
  const [left, right] = [EQ_X[0], EQ_X[EQ_X.length - 1]];
  const lines: Line[] = [];
  const white = (x0: number, x1: number, y: number) => lines.push({ x0, y0: y, x1, y1: y, color: WHITE, width: 2 });

  const groupStarts = new Set(page.groups.map((x) => x.start));
  const serviceStarts = new Set(page.services.map((x) => x.start));
  for (let i = 1; i < n; i++) {
    if (groupStarts.has(i)) continue;
    const y = top + i * EQ_ROW_H;
    white(EQ_X[0], EQ_X[1], y);
    if (serviceStarts.has(i)) white(EQ_X[1], EQ_X[2], y);
    white(EQ_X[4], right, y);
  }
  for (const start of groupStarts) {
    if (start === 0) continue;
    const y = top + start * EQ_ROW_H;
    lines.push({ x0: left, y0: y, x1: right, y1: y, color: EQ_GRID_COLOR, width: 2.5 });
  }
  if (n > 0) for (const x of EQ_X.slice(1, -1)) lines.push({ x0: x, y0: top, x1: x, y1: bottom, color: EQ_GRID_COLOR, width: 2.5 });

  // The yellow bar closes the table right after its last row.
  return { fills: [{ left: 28, top: bottom, width: 2457, height: 57, color: SHEET_YELLOW }], lines };
}

// ---------------------------------------------------------------- labor

const LB_CAPACITY: Record<LbBlock, number> = { labor: 9, tire: 10, extra: 4, forklift: 4 };
const LB_SIDE: Record<LbBlock, "left" | "right"> = { labor: "left", tire: "right", extra: "left", forklift: "right" };
export type LbPage = Record<LbBlock, { from: number; count: number }>;
export type LbCell = { name: LbBlock; index: number; label: BoxRect; value: BoxRect };

export function paginateLabor(table: LbTable): LbPage[] {
  const total = Math.max(1, ...LB_BLOCKS.map((n) => Math.ceil(table[n].length / LB_CAPACITY[n])));
  return Array.from({ length: total }, (_, p) =>
    Object.fromEntries(
      LB_BLOCKS.map((n) => {
        const from = p * LB_CAPACITY[n];
        return [n, { from, count: Math.min(LB_CAPACITY[n], Math.max(0, table[n].length - from)) }];
      }),
    ) as LbPage,
  );
}

/** Top edge of each row of a block, and of the end of the last one. */
function rowEdges(name: LbBlock, count: number): number[] {
  let top = LB_PAIR1_TOP;
  let height = (i: number) => (name === "tire" ? LB_TIRE_ROW_H[i] : LB_PAIR1_ROW_H);
  if (name === "extra" || name === "forklift") {
    const right = name === "forklift";
    // Two rows sit as printed; three or four share the same space.
    top = count > 2 ? 1316 : right ? LB_PAIR2_RIGHT_TOP : LB_PAIR2_TOP;
    const h = count > 2 ? 270 / count : right ? LB_PAIR2_RIGHT_ROW_H : LB_PAIR2_ROW_H;
    height = () => h;
  }
  const edges = [top];
  for (let i = 0; i < count; i++) edges.push(edges[i] + height(i));
  return edges;
}

export function laborCells(page: LbPage): LbCell[] {
  return LB_BLOCKS.flatMap((name) => {
    const edges = rowEdges(name, page[name].count);
    const divider = LB_DIVIDER_X[name];
    const left = LB_SIDE[name] === "left";
    const [x0, x1] = left ? [LB_LABEL_X0_LEFT, LB_HLINE_LEFT_X1] : [LB_RIGHT_X0 + 60, LB_VALUE_X1_RIGHT];
    return Array.from({ length: page[name].count }, (_, i) => {
      const box = { top: edges[i], height: edges[i + 1] - edges[i] };
      return {
        name,
        index: page[name].from + i,
        label: { ...box, left: x0, width: divider - 12 - x0 },
        value: { ...box, left: divider + 12, width: x1 - divider - 12 },
      };
    });
  });
}

export function laborArt(page: LbPage): Art {
  const fills: Fill[] = [];
  const lines: Line[] = [];
  const pairs = [
    { names: ["labor", "tire"] as const, title: { top: 342, height: 108 }, bar: { top: 562, height: 536 } },
    { names: ["extra", "forklift"] as const, title: { top: 1174, height: 104 }, bar: { top: 1330, height: 247 } },
  ];
  for (const { names, title, bar } of pairs) {
    if (names.some((n) => page[n].count > 0)) fills.push({ left: 1155, width: 11, ...bar, color: SHEET_ORANGE });
    for (const name of names) {
      const { count } = page[name];
      const left = LB_SIDE[name] === "left";
      // Nothing left of this block on a following sheet: its heading goes too.
      if (count === 0) {
        fills.push({ left: left ? 60 : 1240, width: left ? 1180 : 1230, ...title, color: SHEET_YELLOW });
        continue;
      }
      const edges = rowEdges(name, count);
      const accent = left ? LB_ACCENT_X_LEFT : LB_ACCENT_X_RIGHT;
      for (const x of [accent, LB_DIVIDER_X[name]]) {
        lines.push({ x0: x, y0: edges[0], x1: x, y1: edges[count], color: LB_GRID_COLOR, width: 2.5 });
      }
      for (let i = 1; i < count; i++) {
        lines.push({ x0: left ? accent : LB_HLINE_RIGHT_X0, y0: edges[i], x1: left ? LB_HLINE_LEFT_X1 : accent, y1: edges[i], color: WHITE, width: 2 });
      }
    }
  }
  return { fills, lines };
}

// ---------------------------------------------------------------- text

/** 12 pt on the A4 sheet. */
export const TEXT_PX = 36;
const MIN_TEXT_PX = 17;
export type Measure = (text: string, size: number) => number;

/** One line, or two when that keeps the text larger, at the size that fits the box. */
export function fitText(text: string, box: BoxRect, measure: Measure, twoLines = false, size = TEXT_PX) {
  const room = Math.max(1, box.width - 24);
  const width = (t: string) => measure(t, size) || 1;
  const one = Math.min(size, (size * room) / width(text));
  if (!twoLines || one === size) return { lines: [text], size: Math.max(MIN_TEXT_PX, one) };

  const words = text.split(" ");
  let best = { lines: [text], size: one };
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const s = Math.min(size, (size * room) / Math.max(...lines.map(width)), box.height / 2.2);
    if (s > best.size) best = { lines, size: s };
  }
  return { lines: best.lines, size: Math.max(MIN_TEXT_PX, best.size) };
}
