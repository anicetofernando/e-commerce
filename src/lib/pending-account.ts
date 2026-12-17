import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// After a guest sends a quote request, this short-lived signed cookie tells
// the confirmation page which account the emailed code belongs to, without
// putting the email address in the URL.

const COOKIE_NAME = "albimaq_pending";
const DURATION_S = 60 * 60;
const key = new TextEncoder().encode(process.env.SESSION_SECRET ?? "dev-only-secret");

export type PendingAccount = { userId: string; email: string; quoteNumber: string };

export async function setPendingAccount(pending: PendingAccount) {
  const token = await new SignJWT(pending)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DURATION_S}s`)
    .sign(key);
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURATION_S,
  });
}

export async function getPendingAccount(): Promise<PendingAccount | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string" || typeof payload.email !== "string") return null;
    return { userId: payload.userId, email: payload.email, quoteNumber: String(payload.quoteNumber ?? "") };
  } catch {
    return null;
  }
}

export async function clearPendingAccount() {
  (await cookies()).delete(COOKIE_NAME);
}
