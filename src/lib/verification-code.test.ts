import { describe, expect, it } from "vitest";
import {
  CODE_TTL_MS,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_MS,
  checkCode,
  generateCode,
  hashCode,
  normalizeCode,
  resendWaitSeconds,
} from "./verification-code";

const now = new Date("2026-12-15T12:00:00Z");
const later = (ms: number) => new Date(now.getTime() + ms);

function stateFor(userId: string, code: string, overrides: Partial<{ expiresAt: Date; attempts: number }> = {}) {
  return { codeHash: hashCode(userId, code), expiresAt: later(CODE_TTL_MS), attempts: 0, ...overrides };
}

describe("generateCode", () => {
  it("always gives 6 digits", () => {
    for (let i = 0; i < 200; i++) expect(generateCode()).toMatch(/^\d{6}$/);
  });
});

describe("hashCode", () => {
  it("differs between users for the same code", () => {
    expect(hashCode("u1", "123456")).not.toBe(hashCode("u2", "123456"));
  });
});

describe("normalizeCode", () => {
  it("keeps only digits", () => {
    expect(normalizeCode(" 123-456 ")).toBe("123456");
  });
});

describe("checkCode", () => {
  it("accepts the right code, with spaces", () => {
    expect(checkCode("u1", "123 456", stateFor("u1", "123456"), now)).toBe("ok");
  });
  it("rejects a wrong code", () => {
    expect(checkCode("u1", "654321", stateFor("u1", "123456"), now)).toBe("wrong");
  });
  it("rejects another user's code", () => {
    expect(checkCode("u2", "123456", stateFor("u1", "123456"), now)).toBe("wrong");
  });
  it("rejects a code with the wrong length", () => {
    expect(checkCode("u1", "12345", stateFor("u1", "123456"), now)).toBe("wrong");
  });
  it("rejects an expired code", () => {
    expect(checkCode("u1", "123456", stateFor("u1", "123456", { expiresAt: later(-1) }), now)).toBe("expired");
  });
  it("blocks after too many attempts, even with the right code", () => {
    expect(checkCode("u1", "123456", stateFor("u1", "123456", { attempts: MAX_ATTEMPTS }), now)).toBe(
      "too-many-attempts",
    );
  });
  it("reports when there is no code", () => {
    expect(checkCode("u1", "123456", { codeHash: null, expiresAt: null, attempts: 0 }, now)).toBe("missing");
  });
});

describe("resendWaitSeconds", () => {
  it("allows a first send", () => {
    expect(resendWaitSeconds(null, now)).toBe(0);
  });
  it("makes the visitor wait right after a send", () => {
    expect(resendWaitSeconds(now, later(10_000))).toBe(50);
  });
  it("never asks to wait more than one cooldown", () => {
    expect(resendWaitSeconds(later(10 * 60 * 60 * 1000), now)).toBe(RESEND_COOLDOWN_MS / 1000);
  });
  it("allows again after the cooldown", () => {
    expect(resendWaitSeconds(now, later(RESEND_COOLDOWN_MS))).toBe(0);
  });
});
