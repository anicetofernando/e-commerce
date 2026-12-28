import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { EQUIPMENT_TABLES, IMG_H, IMG_W, LABOR_TABLES, type BoxRect, type RGB } from "@/lib/pricing-data";
import {
  PAGE_MARK,
  TEXT_PX,
  equipmentArt,
  eqCell,
  fitText,
  laborArt,
  laborCells,
  mznText,
  paginateEquipment,
  paginateLabor,
  rowFigures,
  withUnit,
  type Art,
  type PricingDoc,
} from "@/lib/pricing-doc";

// A4 landscape in points: the same shape as the sheets, so they fill the page.
const PAGE_W = 841.89;
const PAGE_H = 595.28;
const S = PAGE_W / IMG_W;
const SY = PAGE_H / IMG_H;
const INK: RGB = [28, 28, 28];
const MZN_INK: RGB = [122, 74, 31];
const color = ([r, g, b]: RGB) => rgb(r / 255, g / 255, b / 255);

/** The PDF's font has no emoji or special symbols: they are left out instead of stopping the download. */
function printable(font: PDFFont, text: string) {
  return [...text]
    .filter((ch) => {
      try {
        font.encodeText(ch);
        return true;
      } catch {
        return false;
      }
    })
    .join("")
    .trim();
}

function sheet(font: PDFFont, page: PDFPage) {
  const measure = (t: string, size: number) => font.widthOfTextAtSize(t, size);

  return {
    art({ fills, lines }: Art) {
      for (const f of fills) page.drawRectangle({ x: f.left * S, y: PAGE_H - (f.top + f.height) * SY, width: f.width * S, height: f.height * SY, color: color(f.color) });
      for (const l of lines) {
        page.drawLine({ start: { x: l.x0 * S, y: PAGE_H - l.y0 * SY }, end: { x: l.x1 * S, y: PAGE_H - l.y1 * SY }, thickness: l.width * S, color: color(l.color) });
      }
    },
    text(raw: string, box: BoxRect, align: "left" | "center" | "right", { twoLines = false, size = TEXT_PX, ink = INK } = {}) {
      const text = printable(font, raw);
      if (!text) return;
      const fit = fitText(text, box, measure, twoLines, size);
      const lineH = fit.size * 1.1;
      const top = box.top + (box.height - lineH * fit.lines.length) / 2;
      fit.lines.forEach((line, i) => {
        const w = measure(line, fit.size);
        const x = align === "left" ? box.left + 12 : align === "right" ? box.left + box.width - 12 - w : box.left + (box.width - w) / 2;
        page.drawText(line, { x: x * S, y: PAGE_H - (top + lineH * i + fit.size * 0.9) * SY, size: fit.size * S, font, color: color(ink) });
      });
    },
  };
}

export async function generatePricingPdf(doc: PricingDoc): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Tabela de Preços Albimaq");
  const font = await pdf.embedFont(StandardFonts.Helvetica);

  const background = async (bgImage: string) => pdf.embedJpg(await readFile(path.join(process.cwd(), "public", "precos", path.basename(bgImage))));
  const newSheet = (img: PDFImage, index: number, total: number) => {
    const page = pdf.addPage([PAGE_W, PAGE_H]);
    page.drawImage(img, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });
    const s = sheet(font, page);
    if (total > 1) s.text(`${index + 1} / ${total}`, PAGE_MARK, "right", { size: 30 });
    return s;
  };

  for (const { prefix, bgImage } of EQUIPMENT_TABLES) {
    const groups = doc.eq[prefix];
    const img = await background(bgImage);
    const pages = paginateEquipment(groups);
    pages.forEach((page, p) => {
      const s = newSheet(img, p, pages.length);
      s.art(equipmentArt(page));
      for (const { g, start, span } of page.groups) {
        s.text(groups[g].un, eqCell(start, span, 2), "center");
        s.text(groups[g].hours, eqCell(start, span, 3), "center");
      }
      for (const { g, r, start, span } of page.services) s.text(groups[g].rows[r].service ?? "", eqCell(start, span, 1), "center", { twoLines: true });
      for (const { g, r, slot } of page.rows) {
        const row = groups[g].rows[r];
        const { com, total, totalNum } = rowFigures(row, groups[g], doc.diesel);
        s.text(row.equip, eqCell(slot, 1, 0), "left", { twoLines: true });
        s.text(withUnit(row.sem, "USD"), eqCell(slot, 1, 4), "center");
        s.text(withUnit(com, "USD"), eqCell(slot, 1, 5), "center");
        const cell = eqCell(slot, 1, 6);
        const mzn = mznText(totalNum, doc.fx);
        if (mzn) {
          s.text(withUnit(total, "USD"), { ...cell, height: cell.height * 0.56 }, "center", { size: 30 });
          s.text(`~ ${mzn}`, { ...cell, top: cell.top + cell.height * 0.52, height: cell.height * 0.44 }, "center", { size: 24, ink: MZN_INK });
        } else {
          s.text(withUnit(total, "USD"), cell, "center");
        }
      }
    });
  }

  for (const { prefix, bgImage, unit } of LABOR_TABLES) {
    const table = doc.lb[prefix];
    const img = await background(bgImage);
    const pages = paginateLabor(table);
    pages.forEach((page, p) => {
      const s = newSheet(img, p, pages.length);
      s.art(laborArt(page));
      for (const { name, index, label, value } of laborCells(page)) {
        s.text(table[name][index].label, label, "left", { twoLines: true });
        s.text(withUnit(table[name][index].value, unit), value, "right");
      }
    });
  }

  return pdf.save();
}
