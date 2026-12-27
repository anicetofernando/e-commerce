import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl } from "@/lib/email";
import { ATTEMPT_COOKIE, ATTEMPT_PATH, ATTEMPT_SECONDS, googleConfig } from "@/lib/google-oauth";
import { signAttempt } from "@/lib/session";
import { safeNextPath } from "@/lib/utils";

/** Sends the visitor to Google to choose an account. */
export async function GET(request: NextRequest) {
  const config = googleConfig();
  if (!config) return NextResponse.redirect(new URL("/entrar", getSiteUrl()));

  const random = () => crypto.randomBytes(32).toString("base64url");
  const attempt = { state: random(), nonce: random(), verifier: random(), next: safeNextPath(request.nextUrl.searchParams.get("next")) };

  (await cookies()).set(ATTEMPT_COOKIE, await signAttempt(attempt, ATTEMPT_SECONDS), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // Lax: the cookie has to come back when Google returns the visitor here.
    sameSite: "lax",
    maxAge: ATTEMPT_SECONDS,
    path: ATTEMPT_PATH,
  });

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: attempt.state,
    nonce: attempt.nonce,
    code_challenge: crypto.createHash("sha256").update(attempt.verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return NextResponse.redirect(url);
}
