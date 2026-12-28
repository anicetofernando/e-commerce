import { describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import { EQUIPMENT_TABLES } from "@/lib/pricing-data";
import { fitText, laborCells, paginateEquipment, paginateLabor, readPricingDoc, rowFigures, withUnit, type EqRow } from "@/lib/pricing-doc";

vi.mock("server-only", () => ({}));

const row = (equip: string, more: Partial<EqRow> = {}): EqRow => ({ equip, service: "", sem: "10,00", diesel: true, semBase: "", com: "", total: "", ...more });

describe("price table", () => {
  it("shows the printed sheet untouched while nothing was edited", () => {
    const doc = readPricingDoc({});
    for (const { prefix, rows } of EQUIPMENT_TABLES) {
      const shown = doc.eq[prefix].flatMap((g) => g.rows.map((r) => ({ sem: r.sem, com: r.diesel ? rowFigures(r, g, doc.diesel).com : r.com, total: rowFigures(r, g, doc.diesel).total })));
      expect(shown).toEqual(rows.map((r) => ({ sem: r.sem, com: r.com ?? "", total: r.total })));
      expect(paginateEquipment(doc.eq[prefix])).toHaveLength(1);
    }
  });

  it("keeps what was typed in the earlier editor", () => {
    const doc = readPricingDoc({ "pt-eq-r0-equip": "Empilhador novo", "pt-eq-r0-sem": "40,00", "shared-fx": "64,50" });
    expect(doc.eq["pt-eq"][0].rows[0]).toMatchObject({ equip: "Empilhador novo", sem: "40,00" });
    expect(doc.fx).toBe("64,50");
    expect(readPricingDoc(doc)).toEqual(doc);
  });

  it("works out the figures of a new row", () => {
    const group = { un: "Hora", hours: "8", hoursBase: "8", rows: [] };
    expect(rowFigures(row("Nova"), group, "30")).toMatchObject({ com: "13,00", total: "80,00", totalNum: 80 });
    expect(rowFigures(row("Nova", { sem: "" }), group, "30")).toMatchObject({ total: "" });
  });

  it("writes prices the same way, and words without the currency", () => {
    expect(withUnit("20.5", "USD")).toBe("20,50 USD");
    expect(withUnit("1500.5", "MZN")).toBe("1.500,50 MZN");
    expect(withUnit("1.500", "MZN")).toBe("1.500,00 MZN");
    expect(withUnit("Sob consulta", "USD")).toBe("Sob consulta");
    expect(withUnit("-", "USD")).toBe("-");
    const doc = readPricingDoc({ "pt-lb-labor-1-lbl": "Electrecista Auto" });
    expect(doc.lb["pt-lb"].labor[1].label).toBe("Electricista Auto");
  });

  it("goes on to another sheet when one is full, without losing or repeating a row", () => {
    const groups = [
      { un: "Hora", hours: "8", hoursBase: "8", rows: Array.from({ length: 15 }, (_, i) => row(`a${i}`)) },
      { un: "Dia", hours: "1", hoursBase: "1", rows: [row("b0", { service: "Mecânico" }), ...Array.from({ length: 24 }, (_, i) => row(`b${i + 1}`, { service: null }))] },
    ];
    const pages = paginateEquipment(groups);
    expect(pages.map((p) => p.rows.length)).toEqual([17, 17, 6]);
    expect(pages.flatMap((p) => p.rows.map((x) => groups[x.g].rows[x.r].equip))).toEqual(groups.flatMap((g) => g.rows.map((r) => r.equip)));
    // The shared cells start again on every sheet.
    expect(pages[1].groups).toEqual([{ g: 1, start: 0, span: 17 }]);
    expect(pages[1].services).toEqual([{ g: 1, r: 0, start: 0, span: 17 }]);
  });

  it("never lets labour rows leave their block or overlap", () => {
    const table = readPricingDoc({}).lb["pt-lb"];
    const line = { label: "Linha", value: "1,00" };
    const full = { labor: Array(20).fill(line), tire: Array(11).fill(line), extra: Array(5).fill(line), forklift: table.forklift };
    const pages = paginateLabor(full);
    expect(pages).toHaveLength(3);
    for (const page of pages) {
      for (const { name, label } of laborCells(page)) {
        expect(label.top + label.height).toBeLessThanOrEqual(name === "labor" || name === "tire" ? 1131 : 1596);
      }
    }
  });

  it("shrinks a long text to fit its cell", () => {
    const measure = (t: string, size: number) => t.length * size * 0.5;
    const box = { left: 0, top: 0, width: 400, height: 60 };
    expect(fitText("Curto", box, measure).size).toBe(36);
    expect(fitText("Um texto bastante mais comprido", box, measure).size).toBeLessThan(36);
    expect(fitText("Um texto bastante mais comprido", box, measure, true).lines).toHaveLength(2);
  });

  it("makes a PDF with one page for each sheet, whatever is written", async () => {
    const { generatePricingPdf } = await import("@/lib/pricing-pdf");
    const doc = readPricingDoc({});
    doc.eq["pt-eq"][0].rows.push(...Array.from({ length: 20 }, () => row("Máquina → 🚜 nova")));
    const pdf = await PDFDocument.load(await generatePricingPdf(doc));
    expect(pdf.getPageCount()).toBe(6);
  });
});
