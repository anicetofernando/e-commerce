import { describe, expect, it } from "vitest";
import { compareValues, nextOrder, readOrder, serverOrder } from "./table-order";

describe("ordering of the lists", () => {
  it("goes up, down and back to the usual order", () => {
    const up = nextOrder(null, "nome");
    const down = nextOrder(up, "nome");
    expect([up, down, nextOrder(down, "nome"), nextOrder(down, "email")]).toEqual([
      { key: "nome", desc: false }, { key: "nome", desc: true }, null, { key: "email", desc: false },
    ]);
  });

  it("orders texts, numbers and accents, with the empty ones last both ways", () => {
    const list = ["Óleo", null, "filtro 10", "Filtro 2", "—"];
    expect([...list].sort((a, b) => compareValues(a, b, false))).toEqual(["Filtro 2", "filtro 10", "Óleo", null, "—"]);
    expect([...list].sort((a, b) => compareValues(a, b, true))).toEqual(["Óleo", "filtro 10", "Filtro 2", null, "—"]);
    expect([10, 9, 100].sort((a, b) => compareValues(a, b, false))).toEqual([9, 10, 100]);
  });

  it("only accepts the columns of the list", () => {
    const columns = { nome: (dir: string) => `name ${dir}` };
    expect(serverOrder("-nome", columns, "usual")).toBe("name desc");
    expect(serverOrder("nome", columns, "usual")).toBe("name asc");
    for (const bad of [undefined, "", "-", "passwordHash", "constructor"]) expect(serverOrder(bad, columns, "usual")).toBe("usual");
    expect(readOrder("-")).toBeNull();
  });
});
