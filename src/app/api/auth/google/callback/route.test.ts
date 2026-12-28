import { generateKeyPair, SignJWT } from "jose";
import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  key: undefined as unknown,
  create: vi.fn(),
  update: vi.fn(),
  findUnique: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (h.jar.has(name) ? { value: h.jar.get(name) } : undefined),
    set: (name: string, value: string) => h.jar.set(name, value),
    delete: (c: string | { name: string }) => h.jar.delete(typeof c === "string" ? c : c.name),
  }),
}));
vi.mock("@/lib/db", () => ({ prisma: { user: { create: h.create, update: h.update, findUnique: h.findUnique, findUniqueOrThrow: async () => ({ passwordHash: "x" }) } } }));
vi.mock("@/lib/email", () => ({ getSiteUrl: () => "https://site.test" }));
vi.mock("jose", async (original) => ({ ...(await original<typeof import("jose")>()), createRemoteJWKSet: () => async () => h.key }));

import { GET as start } from "../route";
import { GET as callback } from "./route";

const google = await generateKeyPair("RS256");

/** Goes to Google and comes back, with Google answering with the given claims. */
async function signIn(claims: object, { audience = "cliente", nonce }: { audience?: string; nonce?: string } = {}) {
  const leave = new URL((await start(new NextRequest("https://site.test/api/auth/google?next=/conta/cotacoes"))).headers.get("location")!);
  const idToken = await new SignJWT({ ...claims, nonce: nonce ?? leave.searchParams.get("nonce") })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer("https://accounts.google.com")
    .setAudience(audience)
    .setExpirationTime("5m")
    .sign(google.privateKey);
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ id_token: idToken })));
  const back = await callback(new NextRequest(`https://site.test/api/auth/google/callback?code=c&state=${leave.searchParams.get("state")}`));
  return back.headers.get("location");
}

beforeEach(() => {
  h.jar.clear();
  h.key = google.publicKey;
  vi.resetAllMocks();
  vi.stubEnv("GOOGLE_CLIENT_ID", "cliente");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "segredo");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const ana = { email: "ana@gmail.com", email_verified: true, name: "Ana" };

it("creates the account, starts the session and returns to the page asked for", async () => {
  h.findUnique.mockResolvedValue(null);
  h.create.mockResolvedValue({ id: "u1" });
  expect(await signIn(ana)).toBe("https://site.test/conta/cotacoes");
  expect(h.create.mock.calls[0][0].data).toMatchObject({ name: "Ana", email: "ana@gmail.com", hasPassword: false, usesGoogle: true, emailVerified: true });
  expect([...h.jar.keys()]).toEqual(["albimaq_session"]);
});

it("replaces the password of an account whose email was never confirmed", async () => {
  h.findUnique.mockResolvedValue({ id: "u1", role: "CUSTOMER", emailVerified: false });
  await signIn(ana);
  expect(h.update.mock.calls[0][0].data).toMatchObject({ hasPassword: false, emailVerified: true });
});

it("remembers that a confirmed customer uses Google and keeps their password", async () => {
  h.findUnique.mockResolvedValue({ id: "u1", role: "CUSTOMER", emailVerified: true });
  await signIn(ana);
  expect(h.update.mock.calls[0][0].data).toEqual({ usesGoogle: true });
});

it("never opens a session for an administrator, another site's token or a replayed one", async () => {
  h.findUnique.mockResolvedValue({ id: "a1", role: "ADMIN", emailVerified: true });
  expect(await signIn(ana)).toBe("https://site.test/entrar?google=palavra");
  expect(await signIn(ana, { audience: "outro" })).toBe("https://site.test/entrar?google=falhou");
  expect(await signIn(ana, { nonce: "antigo" })).toBe("https://site.test/entrar?google=falhou");
  expect(h.jar.has("albimaq_session")).toBe(false);
});
