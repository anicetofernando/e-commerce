import { expect, it } from "vitest";
import { decode, encode } from "./site-cache-codec";

it("gives back what it was given, dates included", () => {
  const value = { a: 1, when: new Date("2026-12-28T10:00:00Z"), list: [{ d: new Date(0), t: "2026-12-28T10:00:00.000Z" }], none: null };
  expect(decode(encode(value))).toEqual(value);
  expect(decode(encode(null))).toBeNull();
  expect(decode(encode([]))).toEqual([]);
});
