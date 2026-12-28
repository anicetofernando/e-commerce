import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession, passwordStamp } from "@/lib/session";

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      company: true,
      taxId: true,
      role: true,
      emailVerified: true,
      hasPassword: true,
      usesGoogle: true,
      emailVerificationCodeSentAt: true,
      passwordHash: true,
      createdAt: true,
    },
  });
  if (!user) return null;

  const { passwordHash, ...rest } = user;
  if (session.stamp && session.stamp !== passwordStamp(passwordHash)) return null;
  return rest;
});

/** A customer who has not yet typed the code sent to their email has no customer area. */
export const mustConfirmEmail = (user: { role: string; emailVerified: boolean }) => user.role !== "ADMIN" && !user.emailVerified;

export const requireUser = cache(async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  if (mustConfirmEmail(user)) redirect("/verificar-email");
  return user;
});

export const requireAdmin = cache(async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  if (user.role !== "ADMIN") redirect("/");
  return user;
});
