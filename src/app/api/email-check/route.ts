// TEMPORARY diagnostic route — remove once email sending is confirmed.
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { diagnoseSmtp } from "@/lib/email";

export const dynamic = "force-dynamic";

function tokenMatches(given: string | null) {
  const expected = process.env.EMAIL_CHECK_TOKEN;
  if (!expected || !given || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (!tokenMatches(url.searchParams.get("token"))) {
    return new NextResponse("Not found", { status: 404 });
  }
  const to = url.searchParams.get("to");
  // Only company addresses can receive the test email.
  const testTo = to && /^[^@\s]+@albimaq\.co\.mz$/i.test(to) ? to : undefined;
  return NextResponse.json(await diagnoseSmtp(testTo));
}
