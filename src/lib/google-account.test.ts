import { expect, it } from "vitest";
import { googleDecision, googleErrorMessage, needsPassword } from "./google-account";

const ana = { email: "Ana@Gmail.com", email_verified: true, name: "Ana" };
const customer = { role: "CUSTOMER", emailVerified: true };

it("creates an account for a new, confirmed address", () => {
  expect(googleDecision(ana, null)).toEqual({ action: "create", email: "ana@gmail.com", name: "Ana" });
  expect(googleDecision({ ...ana, name: " " }, null)).toMatchObject({ name: "ana" });
});

it("refuses an address Google has not confirmed", () => {
  expect(googleDecision({ ...ana, email_verified: false }, null)).toEqual({ action: "refuse", reason: "email" });
  expect(googleDecision({ email_verified: true }, null)).toEqual({ action: "refuse", reason: "email" });
});

it("opens an existing account only for mailboxes run by Google, and never an administrator's", () => {
  expect(googleDecision(ana, customer)).toEqual({ action: "enter", confirmEmail: false });
  expect(googleDecision(ana, { ...customer, emailVerified: false })).toEqual({ action: "enter", confirmEmail: true });
  const work = { ...ana, email: "ana@empresa.co.mz" };
  expect(googleDecision({ ...work, hd: "empresa.co.mz" }, customer)).toMatchObject({ action: "enter" });
  expect(googleDecision(work, customer)).toEqual({ action: "refuse", reason: "palavra" });
  expect(googleDecision(ana, { ...customer, role: "ADMIN" })).toEqual({ action: "refuse", reason: "palavra" });
});

it("only shows known messages", () => {
  expect(googleErrorMessage("cancelado")).toContain("cancelada");
  expect([googleErrorMessage("toString"), googleErrorMessage(undefined)]).toEqual([undefined, undefined]);
});

it("asks for a password only on accounts created from a quote request", () => {
  const sent = new Date();
  expect(needsPassword({ hasPassword: false, usesGoogle: false, emailVerificationCodeSentAt: sent })).toBe(true);
  expect(needsPassword({ hasPassword: true, usesGoogle: false, emailVerificationCodeSentAt: sent })).toBe(false);
  expect(needsPassword({ hasPassword: false, usesGoogle: true, emailVerificationCodeSentAt: sent })).toBe(false);
  // Google account from before the mark existed.
  expect(needsPassword({ hasPassword: false, usesGoogle: false, emailVerificationCodeSentAt: null })).toBe(false);
});
