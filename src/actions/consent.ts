"use server";

import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/db";
import { CONSENT_COOKIE, REGION_PROVINCES, type Consent } from "@/lib/consent";

/** Keeps the visitor's choice; with optional cookies accepted, adds one to the total of their province. */
export async function saveConsent(choice: Consent) {
  const store = await cookies();
  const before = store.get(CONSENT_COOKIE)?.value;
  const value: Consent = choice === "todos" ? "todos" : "essenciais";
  store.set(CONSENT_COOKIE, value, { path: "/", maxAge: 60 * 60 * 24 * 180, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  if (value !== "todos" || before === "todos") return;

  const h = await headers();
  if (h.get("x-vercel-ip-country") !== "MZ") return;
  const province = REGION_PROVINCES[h.get("x-vercel-ip-country-region") as keyof typeof REGION_PROVINCES];
  if (!province) return;
  await prisma.visitorProvince.upsert({ where: { province }, create: { province, visits: 1 }, update: { visits: { increment: 1 } } });
}
