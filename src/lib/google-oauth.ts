import "server-only";
import { getSiteUrl } from "@/lib/email";

/** The Google sign-in, or null until its two values are set on the server (the button stays hidden). */
export function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  // Must be exactly the address registered in Google Cloud.
  return { clientId, clientSecret, redirectUri: `${getSiteUrl().replace(/\/$/, "")}/api/auth/google/callback` };
}

/** Holds one sign-in attempt between leaving for Google and coming back. */
export const ATTEMPT_COOKIE = "albimaq_google";
export const ATTEMPT_PATH = "/api/auth/google";
export const ATTEMPT_SECONDS = 600;
