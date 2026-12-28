import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSiteUrl } from "@/lib/email";
import { googleDecision, type GoogleError, type GoogleProfile } from "@/lib/google-account";
import { ATTEMPT_COOKIE, ATTEMPT_PATH, googleConfig } from "@/lib/google-oauth";
import { createSession, readAttempt } from "@/lib/session";

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

const go = (path: string) => NextResponse.redirect(new URL(path, getSiteUrl()));
const refuse = (reason: GoogleError) => go(`/entrar?google=${reason}`);

/** An unusable password: the account has none until the customer chooses one. */
const noPassword = () => bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);

/** Google sends the visitor back here. */
export async function GET(request: NextRequest) {
  const config = googleConfig();
  if (!config) return go("/entrar");

  const cookieStore = await cookies();
  const attempt = await readAttempt(cookieStore.get(ATTEMPT_COOKIE)?.value);
  cookieStore.delete({ name: ATTEMPT_COOKIE, path: ATTEMPT_PATH });

  const params = request.nextUrl.searchParams;
  if (params.get("error")) return refuse(params.get("error") === "access_denied" ? "cancelado" : "falhou");
  const code = params.get("code");
  if (!attempt || !code || params.get("state") !== attempt.state) return refuse("falhou");

  let profile: GoogleProfile;
  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: config.redirectUri,
        grant_type: "authorization_code",
        code_verifier: attempt.verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json()) as { id_token?: string; error?: string };
    if (!res.ok || !data.id_token) throw new Error(data.error ?? `HTTP ${res.status}`);
    const { payload } = await jwtVerify(data.id_token, googleKeys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: config.clientId,
      algorithms: ["RS256"],
    });
    if (payload.nonce !== attempt.nonce) throw new Error("nonce");
    profile = payload;
  } catch (error) {
    console.error("[google] sign-in failed:", error instanceof Error ? error.message : "unknown");
    return refuse("falhou");
  }

  const email = typeof profile.email === "string" ? profile.email.trim().toLowerCase() : "";
  const existing = email ? await prisma.user.findUnique({ where: { email }, select: { id: true, role: true, emailVerified: true } }) : null;
  const decision = googleDecision(profile, existing);
  if (decision.action === "refuse") return refuse(decision.reason);

  let userId: string;
  if (decision.action === "create") {
    const user = await prisma.user.create({
      data: { name: decision.name, email: decision.email, passwordHash: await noPassword(), hasPassword: false, usesGoogle: true, emailVerified: true },
    });
    userId = user.id;
  } else {
    userId = existing!.id;
    await prisma.user.update({
      where: { id: userId },
      data: {
        usesGoogle: true,
        // Nobody had proved this address was theirs: a password set before now may be someone else's.
        ...(decision.confirmEmail && {
          emailVerified: true,
          passwordHash: await noPassword(),
          hasPassword: false,
          emailVerificationToken: null,
          emailVerificationCodeHash: null,
          resetToken: null,
          resetTokenExpiresAt: null,
        }),
      },
    });
  }

  await createSession(userId);
  return go(attempt.next ?? "/conta");
}
