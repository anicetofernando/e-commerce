import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { EN } from "./en";
import { ACTIVITY_KEYS, DEFAULT_HOME_CONTENT } from "../home-content";
import { DEFAULT_PAGES_CONTENT } from "../pages-content";
import { DEFAULT_SERVICES_CONTENT } from "../services-content";
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "../constants";
import { DEFAULT_FOOTER_ABOUT, DEFAULT_HOME_STATS } from "../site-content";
import { QUOTE_FIELDS, QUOTE_PROGRESS, QUOTE_STATUS_CUSTOMER_LABELS, QUOTE_TYPES } from "../quote";

/** The same word in both languages. */
const SAME = new Set(["Email", "Email *", "WhatsApp", "NUIT", "Tonline", "· OEM:", "Slide"]);
const missing = (texts: (string | undefined)[]) => [...new Set(texts.map((t) => t?.trim() ?? ""))].filter((t) => t && !SAME.has(t) && !(t in EN));

it("has English for every text written in the pages", () => {
  const src = path.resolve(__dirname, "../..");
  const files = (fs.readdirSync(src, { recursive: true }) as string[]).filter((f) => f.endsWith(".tsx") && !f.includes("admin"));
  const used = files.flatMap((f) => {
    const code = fs.readFileSync(path.join(src, f), "utf8");
    return [...code.matchAll(/\btr\(("(?:[^"\\]|\\.)*")\)/g)].map((m) => JSON.parse(m[1]) as string);
  });
  expect(used.length).toBeGreaterThan(150);
  expect(missing(used)).toEqual([]);
});

it("has English for the original texts of the editable pages", () => {
  const { about, services, faq, contact, footer } = DEFAULT_PAGES_CONTENT;
  const h = DEFAULT_HOME_CONTENT;
  expect(
    missing([
      ...h.heroBadges, h.ctaBandTitle, h.ctaBandText, h.testimonialsTitle,
      ...ACTIVITY_KEYS.flatMap((k) => [h.activities[k].title, h.activities[k].description]),
      about.title, about.storyTitle, ...about.story, about.button, about.valuesTitle, ...about.values.flatMap((v) => [v.title, v.text]),
      services.title, services.intro,
      ...Object.values(services.items).flatMap((s) => [s.title, s.description, s.imageAlt, s.button]),
      faq.title, faq.intro, ...faq.items.flatMap((i) => [i.question, i.answer]),
      ...Object.values(contact), ...Object.values(footer),
      DEFAULT_FOOTER_ABOUT, ...DEFAULT_HOME_STATS.map((s) => s.label),
    ]),
  ).toEqual([]);
});

it("has English for the quote form", () => {
  const fields = Object.values(QUOTE_FIELDS).flat();
  const texts = [...QUOTE_TYPES.flatMap((t) => [t.label, t.hint]), ...fields.flatMap((f) => [f.label, f.placeholder, ...(f.options ?? [])])];
  expect(missing(texts).filter((t) => /[a-z]/i.test(t))).toEqual([]);
});

it("has English for the machines, services and photos of the service pages", () => {
  const strings = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => (k === "image" || k === "icon" || k === "partsBanner" ? [] : strings(x))) : []);
  expect(missing(strings(DEFAULT_SERVICES_CONTENT))).toEqual([]);
});

it("has English for the states shown in the customer area", () => {
  expect(missing([...Object.values(ORDER_STATUS_LABELS), ...Object.values(PAYMENT_METHOD_LABELS), ...Object.values(QUOTE_STATUS_CUSTOMER_LABELS), ...QUOTE_PROGRESS.map((s) => s.label)])).toEqual([]);
});
