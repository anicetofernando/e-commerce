import { describe, expect, it } from "vitest";
import { describeQuoteDetails, generateQuoteNumber, isQuoteType, sanitizeQuoteDetails } from "./quote";

describe("sanitizeQuoteDetails", () => {
  it("keeps only the questions of the chosen type", () => {
    expect(sanitizeQuoteDetails("ALUGUER", { equipamento: "Escavadora", hacker: "x", quantidade: "3" })).toEqual({
      equipamento: "Escavadora",
    });
  });
  it("drops empty answers and trims", () => {
    expect(sanitizeQuoteDetails("VENDA", { marcaModelo: "  CAT 320D ", referencia: "   " })).toEqual({ marcaModelo: "CAT 320D" });
  });
  it("accepts only listed options for selects", () => {
    expect(sanitizeQuoteDetails("REPARACAO", { urgencia: "Máquina parada" })).toEqual({ urgencia: "Máquina parada" });
    expect(sanitizeQuoteDetails("REPARACAO", { urgencia: "<script>" })).toEqual({});
  });
  it("checks numbers and dates", () => {
    expect(sanitizeQuoteDetails("VENDA", { quantidade: "abc" })).toEqual({});
    expect(sanitizeQuoteDetails("ALUGUER", { dataInicio: "2027-01-10" })).toEqual({ dataInicio: "2027-01-10" });
    expect(sanitizeQuoteDetails("ALUGUER", { dataInicio: "amanhã" })).toEqual({});
  });
  it("limits long answers", () => {
    expect(sanitizeQuoteDetails("TRANSPORTE", { origem: "a".repeat(500) }).origem).toHaveLength(200);
  });
});

describe("describeQuoteDetails", () => {
  it("labels answers in the form's order", () => {
    expect(describeQuoteDetails("TRANSPORTE", { destino: "Beira", origem: "Maputo" })).toEqual([
      { label: "Origem", value: "Maputo" },
      { label: "Destino", value: "Beira" },
    ]);
  });
  it("copes with missing details", () => {
    expect(describeQuoteDetails("VENDA", null)).toEqual([]);
  });
});

describe("helpers", () => {
  it("recognises quote types", () => {
    expect(isQuoteType("MANUTENCAO")).toBe(true);
    expect(isQuoteType("manutencao")).toBe(false);
  });
  it("numbers requests COT-year-6 digits", () => {
    expect(generateQuoteNumber()).toMatch(/^COT-\d{4}-\d{6}$/);
  });
});
