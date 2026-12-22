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

describe("parseOfferItems", () => {
  it("cleans lines and adds up the total", async () => {
    const { parseOfferItems } = await import("./quote");
    expect(
      parseOfferItems(
        JSON.stringify([
          { description: " Bomba hidráulica ", quantity: "2", unitPrice: "12500.5" },
          { description: "Deslocação", quantity: 1, unitPrice: 5000 },
        ]),
      ),
    ).toEqual({
      items: [
        { description: "Bomba hidráulica", quantity: 2, unitPrice: 12500.5 },
        { description: "Deslocação", quantity: 1, unitPrice: 5000 },
      ],
      total: 30001,
    });
  });
  it("rejects empty or wrong lines", async () => {
    const { parseOfferItems } = await import("./quote");
    expect(parseOfferItems("[]")).toEqual({ error: "Adicione pelo menos uma linha à cotação." });
    expect(parseOfferItems([{ description: "", quantity: 1, unitPrice: 1 }])).toEqual({ error: "Linha 1: falta a descrição." });
    expect(parseOfferItems([{ description: "x", quantity: 0, unitPrice: 1 }])).toEqual({ error: "Linha 1: quantidade inválida." });
    expect(parseOfferItems([{ description: "x", quantity: 1, unitPrice: -5 }])).toEqual({ error: "Linha 1: preço inválido." });
    expect(parseOfferItems("not json")).toEqual({ error: "Linhas da cotação inválidas." });
  });
  it("keeps cents exact", async () => {
    const { parseOfferItems } = await import("./quote");
    const r = parseOfferItems([{ description: "x", quantity: 3, unitPrice: 0.1 }]);
    expect("total" in r && r.total).toBe(0.3);
  });
});

describe("quoteProgressIndex", () => {
  it("places each status on the customer's progress bar", async () => {
    const { quoteProgressIndex } = await import("./quote");
    expect(quoteProgressIndex("NOVA")).toBe(0);
    expect(quoteProgressIndex("RESPONDIDA")).toBe(2);
    expect(quoteProgressIndex("RECUSADA")).toBe(3);
    expect(quoteProgressIndex("FECHADA")).toBe(4);
  });
});
