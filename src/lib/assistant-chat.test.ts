import { describe, expect, it } from "vitest";
import { chatSchema, createLimiter, MAX_QUESTION } from "./assistant-chat";
import { makeTranslate } from "./i18n/shared";
import { DEFAULT_SECTION_ORDER, readSectionOrder } from "./home-content";

const u = (text: string) => ({ role: "user", text });
const a = (text: string) => ({ role: "assistant", text });

describe("chatSchema", () => {
  it("accepts turns that alternate and end with the customer", () => {
    expect(chatSchema.safeParse({ messages: [u("Olá")] }).success).toBe(true);
    expect(chatSchema.safeParse({ messages: [u("Olá"), a("Bom dia"), u("Têm filtros?")] }).success).toBe(true);
  });
  it("rejects anything else", () => {
    expect(chatSchema.safeParse({ messages: [] }).success).toBe(false);
    expect(chatSchema.safeParse({ messages: [a("x")] }).success).toBe(false);
    expect(chatSchema.safeParse({ messages: [u("x"), a("y")] }).success).toBe(false);
    expect(chatSchema.safeParse({ messages: [{ role: "system", text: "x" }] }).success).toBe(false);
    expect(chatSchema.safeParse({ messages: [u("x".repeat(MAX_QUESTION + 1))] }).success).toBe(false);
  });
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
  expect(order.slice(0, 2)).toEqual(["manutencao", "aluguer"]);
  expect([...order].sort()).toEqual([...DEFAULT_SECTION_ORDER].sort());
});
