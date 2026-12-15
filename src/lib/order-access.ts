import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";

// Lets a guest who just placed an order see its confirmation page, without
// exposing any order to whoever guesses its number. The browser that placed
// the order keeps a signed, httpOnly cookie listing its recent order numbers.

const COOKIE_NAME = "albimaq_orders";
const MAX_ORDERS = 10;
const DURATION_S = 30 * 24 * 60 * 60;
const key = new TextEncoder().encode(process.env.SESSION_SECRET ?? "dev-only-secret");

async function readGuestOrders(): Promise<string[]> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return [];
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return Array.isArray(payload.orders) ? payload.orders.filter((o): o is string => typeof o === "string") : [];
  } catch {
    return [];
  }
}

/** Call from a server action right after an order is created. */
export async function rememberGuestOrder(orderNumber: string) {
  const orders = [orderNumber, ...(await readGuestOrders()).filter((o) => o !== orderNumber)].slice(0, MAX_ORDERS);
  const token = await new SignJWT({ orders })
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

/** True when the current visitor placed this order, owns it, or is an admin. */
export async function canViewOrder(order: { orderNumber: string; userId: string | null }) {
  const user = await getCurrentUser();
  if (user?.role === "ADMIN") return true;
  if (user && order.userId === user.id) return true;
  return (await readGuestOrders()).includes(order.orderNumber);
}
