import { describe, expect, it } from "vitest";
import { DEFAULT_PAGES_CONTENT, readPagesContent } from "./pages-content";
import { DEFAULT_SERVICES_CONTENT as D, readServicesContent, SERVICES_EDITION } from "./services-content";

const NEW = ["Empilhador CAT V80E", "Empilhador Manitou MH25-4T", "Empilhador JCB 926", "Cilindro compactador Dynapac CC92"];
const first = D.machines.filter((m) => !NEW.includes(m.name)).map((m) => (m.name === "Pá carregadora CAT 950G" ? { ...m, image: "/servicos/aluguer.png" } : m));

describe("lists saved before the new machines", () => {
  it("get the machines in their place and the new photos", () => {
    expect(readServicesContent({ machines: first }).machines).toEqual(D.machines);
    expect(readServicesContent({ transport: D.transport.map((t) => ({ ...t, image: t.name === "Atrelado ligeiro" ? "" : t.image })) }).transport).toEqual(D.transport);
  });
  it("keep what the admin wrote, chose or emptied", () => {
    const own = "https://res.cloudinary.com/x/image/upload/a.jpg";
    const { machines } = readServicesContent({ machines: [{ ...first[0], description: "Meu texto" }, { ...first.find((m) => m.name === "Pá carregadora CAT 950G")!, image: own }] });
    expect(machines[0].description).toBe("Meu texto");
    expect(machines.find((m) => m.name === "Pá carregadora CAT 950G")?.image).toBe(own);
    expect(machines).toHaveLength(6);
    expect(readServicesContent({ machines: [] }).machines).toEqual([]);
  });
  it("saved again, a removed machine stays removed", () => {
    expect(readServicesContent({ machines: first, edition: SERVICES_EDITION }).machines).toEqual(first);
  });
});

it("a page saved with the first pictures shows the company's own", () => {
  const saved = { services: { items: { aluguer: { banner: "/images/empresa/aluguer-manitou.jpg" }, transporte: { banner: "/images/hero-photos/transporte.jpg" } } } };
  const { items } = readPagesContent(saved).services;
  expect([items.aluguer.banner, items.transporte.banner]).toEqual([DEFAULT_PAGES_CONTENT.services.items.aluguer.banner, DEFAULT_PAGES_CONTENT.services.items.transporte.banner]);
});
