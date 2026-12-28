import { describe, expect, it } from "vitest";
import { excerpt, searchEntries, searchWords } from "@/lib/search-text";

const entries = [
  { kind: "Serviço", title: "Sistemas hidráulicos", href: "/a", text: "Bombas e válvulas" },
  { kind: "Notícia", title: "Cuidar da máquina", href: "/b", text: "O sistema hidráulico precisa de óleo limpo", more: "hydraulic system" },
];

describe("site search", () => {
  it("ignores accents, case and plurals, titles first", () => {
    expect(searchEntries(entries, "HIDRAULICO").map((e) => e.href)).toEqual(["/a", "/b"]);
    expect(searchEntries(entries, "bomba").map((e) => e.href)).toEqual(["/a"]);
    expect(searchWords("Filtros de óleo")).toEqual(["filtro", "de", "oleo"]);
  });
  it("needs every word, and also looks in the other language", () => {
    expect(searchEntries(entries, "bombas oleo")).toEqual([]);
    expect(searchEntries(entries, "hydraulic").map((e) => e.href)).toEqual(["/b"]);
    expect(searchEntries(entries, "  ")).toEqual([]);
  });
  it("shows the part of a long text that matched", () => {
    const text = `${"palavra ".repeat(60)}turbo ${"final ".repeat(60)}`;
    expect(excerpt(text, "turbo")).toContain("turbo");
    expect(excerpt(text, "turbo").length).toBeLessThan(180);
  });
});
