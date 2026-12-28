import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_COLORS, brandTones, contrast, inkTones, paintEmail, readTheme, themeVariables } from "./theme";

const COLORS = ["#1d4ed8", "#facc15", "#ffffff", "#000000", "#15803d", "#dc2626", "#f0abfc", "#808080", "#00ffff"];

describe("cores do site", () => {
  it("sem escolha, fica tudo como estava", () => {
    expect(themeVariables(readTheme({}))).toEqual({});
    expect(themeVariables(readTheme(DEFAULT_COLORS))).toEqual({});
    expect(paintEmail("color: #e04a00; background: #101826; a { #ff8a4c }", readTheme(null))).toBe("color: #e04a00; background: #101826; a { #ff8a4c }");
  });

  it("os tons originais são os mesmos do globals.css", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    for (const [name, hex] of Object.entries(themeVariables({ brand: "", ink: "" }, true))) expect(css).toContain(`${name}: ${hex};`);
  });

  it("aceita só cores", () => {
    expect(readTheme({ brand: "red;}body{display:none", ink: "#12345" })).toEqual({ brand: "", ink: "" });
    expect(readTheme({ brand: "#1D4ED8" }).brand).toBe("#1d4ed8");
  });

  it("uma cor quase igual à original dá quase os mesmos tons", () => {
    const [was, now] = [brandTones(""), brandTones("#e04b00")];
    expect(contrast(was[50], now[50])).toBeLessThan(1.05);
    expect(contrast(was[800], now[800])).toBeLessThan(1.1);
  });

  it.each(COLORS)("lê-se sempre bem com %s", (color) => {
    const [brand, ink] = [brandTones(color), inkTones(color)];
    for (const hex of [...Object.values(brand), ...Object.values(ink)]) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(contrast(brand[600], "#ffffff")).toBeGreaterThanOrEqual(contrast(DEFAULT_COLORS.brand, "#ffffff") - 0.01);
    expect(contrast(brand[700], brand[50])).toBeGreaterThan(4.5);
    expect(contrast(ink[900], "#ffffff")).toBeGreaterThanOrEqual(12);
    expect(contrast(ink[600], "#ffffff")).toBeGreaterThan(7);
    expect(contrast(brand[400], ink[900])).toBeGreaterThan(4);
    expect(contrast(ink[300], ink[900])).toBeGreaterThan(4.5);
  });

  it("os emails levam as cores escolhidas", () => {
    const html = paintEmail("a #e04a00 b #101826", readTheme({ brand: "#1d4ed8", ink: "#14532d" }));
    expect(html).toContain("#1d4ed8");
    expect(html).not.toMatch(/#e04a00|#101826/);
  });
});
