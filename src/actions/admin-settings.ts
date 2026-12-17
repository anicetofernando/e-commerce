"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { adminSiteSettingsSchema } from "@/lib/validation";
import type { AuthFormState } from "@/actions/auth";
import { getSiteSettings } from "@/lib/data";

export async function updateSiteSettings(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  await requireAdmin();

  const validated = adminSiteSettingsSchema.safeParse({
    companyName: formData.get("companyName"),
    phonePrimary: formData.get("phonePrimary"),
    phoneSecondary: formData.get("phoneSecondary") || "",
    whatsapp: formData.get("whatsapp") || "",
    email: formData.get("email"),
    address: formData.get("address"),
    hours: formData.get("hours"),
    usdExchangeRate: formData.get("usdExchangeRate"),
  });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const data = validated.data;
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      companyName: data.companyName,
      phonePrimary: data.phonePrimary,
      phoneSecondary: data.phoneSecondary || "",
      whatsapp: data.whatsapp || data.phonePrimary,
      email: data.email,
      address: data.address,
      hours: data.hours,
      usdExchangeRate: data.usdExchangeRate,
    },
    update: {
      companyName: data.companyName,
      phonePrimary: data.phonePrimary,
      phoneSecondary: data.phoneSecondary || "",
      whatsapp: data.whatsapp || data.phonePrimary,
      email: data.email,
      address: data.address,
      hours: data.hours,
      usdExchangeRate: data.usdExchangeRate,
    },
  });

  revalidatePath("/", "layout");
  return { message: "Definições atualizadas com sucesso." };
}

/** Turns the whole store's quote-only mode on or off (no prices, cart or checkout). */
export async function setQuoteOnlyMode(enabled: boolean) {
  await requireAdmin();
  const current = await getSiteSettings();
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      companyName: current.companyName,
      phonePrimary: current.phonePrimary,
      phoneSecondary: current.phoneSecondary,
      whatsapp: current.whatsapp,
      email: current.email,
      address: current.address,
      hours: current.hours,
      usdExchangeRate: current.usdExchangeRate,
      quoteOnlyMode: enabled,
    },
    update: { quoteOnlyMode: enabled },
  });
  revalidatePath("/", "layout");
  return { enabled };
}
