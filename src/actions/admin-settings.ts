"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { adminSiteSettingsSchema } from "@/lib/validation";
import type { AuthFormState } from "@/actions/auth";
import { getSiteSettings } from "@/lib/data";
import { HOME_STATS_COUNT } from "@/lib/site-content";

export async function updateSiteSettings(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  await requireAdmin();

  const statRows = Array.from({ length: HOME_STATS_COUNT }, (_, i) => ({
    value: formData.get(`stat_value_${i}`) || 0,
    suffix: formData.get(`stat_suffix_${i}`) || "",
    label: formData.get(`stat_label_${i}`) || "",
    source: formData.get(`stat_source_${i}`) || "",
    auto: formData.get(`stat_auto_${i}`) === "on",
  }));

  const validated = adminSiteSettingsSchema.safeParse({
    companyName: formData.get("companyName"),
    phonePrimary: formData.get("phonePrimary"),
    phoneSecondary: formData.get("phoneSecondary") || "",
    whatsapp: formData.get("whatsapp") || "",
    email: formData.get("email"),
    address: formData.get("address"),
    hours: formData.get("hours"),
    usdExchangeRate: formData.get("usdExchangeRate"),
    footerAbout: formData.get("footerAbout") || "",
    facebookUrl: formData.get("facebookUrl") || "",
    instagramUrl: formData.get("instagramUrl") || "",
    linkedinUrl: formData.get("linkedinUrl") || "",
    youtubeUrl: formData.get("youtubeUrl") || "",
    foundedYear: formData.get("foundedYear") || 0,
    homeStats: statRows,
  });
  if (!validated.success) {
    const { fieldErrors } = validated.error.flatten();
    const statIssue = validated.error.issues.find((i) => i.path[0] === "homeStats");
    return {
      errors: statIssue ? { ...fieldErrors, homeStats: [`Números da empresa, linha ${Number(statIssue.path[1]) + 1}: ${statIssue.message}`] } : fieldErrors,
    };
  }

  const d = validated.data;
  const fields = {
    companyName: d.companyName,
    phonePrimary: d.phonePrimary,
    phoneSecondary: d.phoneSecondary || "",
    whatsapp: d.whatsapp || d.phonePrimary,
    email: d.email,
    address: d.address,
    hours: d.hours,
    usdExchangeRate: d.usdExchangeRate,
    footerAbout: d.footerAbout || "",
    facebookUrl: d.facebookUrl || "",
    instagramUrl: d.instagramUrl || "",
    linkedinUrl: d.linkedinUrl || "",
    youtubeUrl: d.youtubeUrl || "",
    foundedYear: d.foundedYear,
    // Rows left without a label are not shown.
    homeStats: d.homeStats.filter((s) => s.label),
  };
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...fields },
    update: fields,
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
