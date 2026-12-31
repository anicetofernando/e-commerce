import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { withMachines, type HeroSlideData } from "./hero-slides";
import { sortMedia } from "./gallery";
import { DEFAULT_SERVICES_CONTENT as D } from "./services-content";

const slide = (id: string, ctaHref: string): HeroSlideData => ({ id, headlineMain: id, headlineHighlight: "", description: "", ctaLabel: "", ctaHref, photoUrl: "/a.png", photoAlt: "", photoCompact: false });

it("only the machines with the company's own photo come, after the slide about rental", () => {
  const slides = [slide("a", "/loja"), slide("b", "/servicos/aluguer"), slide("c", "/servicos/transporte")];
  const ids = withMachines(slides, [{ ...D.machines[0], image: "https://res.cloudinary.com/x/image/upload/a.jpg" }, { ...D.machines[1], image: "" }, D.machines[2]]).map((s) => s.id);
  expect(ids).toEqual(["a", "b", "maquina-empilhador-2-5-toneladas", "c"]);
  expect(withMachines([], D.machines).map((s) => s.photoAlt)).toEqual(["Empilhador 4,5 toneladas", "Empilhador CAT V80E", "Empilhador Manitou MH25-4T", "Empilhador JCB 926", "Manitou MT1435", "Pá carregadora CAT 950G", "Cilindro compactador Dynapac CC92"]);
  expect(withMachines(slides, [])).toEqual(slides);
});

it("the photos of the machines exist", () => {
  expect(D.machines.filter((m) => m.image && !existsSync(`public${m.image}`)).map((m) => m.name)).toEqual([]);
});

it("videos come before the photos of an album", () => {
  const v = "https://res.cloudinary.com/x/video/upload/v1/a.mp4";
  expect(sortMedia(["/1.jpg", v, "/2.jpg"])).toEqual([v, "/1.jpg", "/2.jpg"]);
});
