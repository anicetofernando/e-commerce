import { expect, it } from "vitest";
import { chatSchema, createLimiter, MAX_QUESTION } from "./assistant-chat";
import { makeTranslate } from "./i18n/shared";
import { DEFAULT_SECTION_ORDER, readSectionOrder } from "./home-content";

it("chatSchema takes the question and the one before it", () => {
  const ok = (questions: unknown) => chatSchema.safeParse({ questions }).success;
  expect([ok(["Olá"]), ok(["Têm filtros?", "E o preço?"])]).toEqual([true, true]);
  expect([ok([]), ok([" "]), ok([1]), ok(["a", "b", "c"]), ok(["x".repeat(MAX_QUESTION + 1)])]).toEqual([false, false, false, false, false]);
});

it("createLimiter blocks after the maximum and frees after the window", () => {
  const allow = createLimiter(2, 1000);
  expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2)]).toEqual([true, true, false, true]);
  expect(allow("a", 1500)).toBe(true);
});

it("makeTranslate keeps unknown texts and outer spaces", () => {
  const tr = makeTranslate({ Peças: "Parts" });
  expect([tr(" Peças "), tr("Outro"), tr("constructor"), tr(null)]).toEqual([" Parts ", "Outro", "constructor", null]);
  expect(makeTranslate(null)("Peças")).toBe("Peças");
});

it("readSectionOrder keeps the saved order and completes it", () => {
  expect(readSectionOrder(undefined)).toEqual(DEFAULT_SECTION_ORDER);
  const order = readSectionOrder(["manutencao", "xpto", "aluguer", "manutencao"]);
  expect(order.filter((k) => ["manutencao", "aluguer"].includes(k))).toEqual(["manutencao", "aluguer"]);
  // A new block shows up beside its neighbour, not at the bottom of the page.
  expect(order[order.indexOf("manutencao") + 1]).toBe("contactos");
  expect([...order].sort()).toEqual([...DEFAULT_SECTION_ORDER].sort());
});
