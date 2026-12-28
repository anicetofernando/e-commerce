import "server-only";
import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";

const secretKey = process.env.SESSION_SECRET ?? "dev-only-secret";
const encodedKey = new TextEncoder().encode(secretKey);
const COOKIE_NAME = "albimaq_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

type SessionPayload = {
  userId: string;
  expiresAt: number;
  /** Mark of the password in use when signing in (absent in older sessions). */
  stamp?: string;
};

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

export async function decrypt(session: string | undefined = "") {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Changes with the password, so that a new password ends every other session. */
export const passwordStamp = (passwordHash: string) => crypto.createHash("sha256").update(passwordHash).digest("hex").slice(0, 16);

export async function createSession(userId: string) {
  const { passwordHash } = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { passwordHash: true } });
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const session = await encrypt({ userId, expiresAt, stamp: passwordStamp(passwordHash) });
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: new Date(expiresAt),
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME)?.value;
  if (!cookie) return null;
  return decrypt(cookie);
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

type SignInAttempt = { state: string; nonce: string; verifier: string; next: string | null };

/** A Google sign-in in progress, signed so that it cannot be made up. */
export async function signAttempt(attempt: SignInAttempt, seconds: number) {
  return new SignJWT(attempt)
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("google-sign-in")
    .setExpirationTime(`${seconds}s`)
    .sign(encodedKey);
}

export async function readAttempt(token: string | undefined): Promise<SignInAttempt | null> {
  try {
    const { payload } = await jwtVerify(token ?? "", encodedKey, { algorithms: ["HS256"], audience: "google-sign-in" });
    return payload as unknown as SignInAttempt;
  } catch {
    return null;
  }
}
