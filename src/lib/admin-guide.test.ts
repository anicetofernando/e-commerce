import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SHOTS } from "../../scripts/guide-shots.mjs";
import { firstSteps, guideChapters, guideImage } from "./admin-guide";
import sizes from "./admin-guide-pictures.json";

const screens = guideChapters.flatMap((c) => c.tasks.flatMap((t) => t.screens.map((steps, i) => ({ name: guideImage(c.id, t.id, i), steps }))));

describe("guia do painel", () => {
  it.each(screens)("$name tem imagem e um número por passo", ({ name, steps }) => {
    expect((SHOTS as Record<string, { mark: unknown[] }>)[name]?.mark).toHaveLength(steps.length);
    expect(existsSync(`public/guia/${name}.jpg`)).toBe(true);
    expect((sizes as Record<string, number[]>)[name]).toHaveLength(2);
  });

  it("continua a contar de uma imagem para a outra", () => {
    expect(firstSteps({ id: "x", title: "x", screens: [["a", "b"], ["c"], ["d"]] })).toEqual([1, 3, 4]);
  });

  it("não repete capítulos nem imagens", () => {
    expect(new Set(screens.map((s) => s.name)).size).toBe(screens.length);
  });
});
