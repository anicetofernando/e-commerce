"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { adminSiteSettingsSchema } from "@/lib/validation";
import type { AuthFormState } from "@/actions/auth";
import { getSiteSettings } from "@/lib/data";
import { HOME_STATS_COUNT } from "@/lib/site-content";
import { HEX, readTheme, type SiteTheme } from "@/lib/theme";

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

/** Saves some fields, creating the settings with today's contacts if they were never saved. */
async function saveSettings(fields: { quoteOnlyMode: boolean } | { theme: SiteTheme }) {
  const { companyName, phonePrimary, phoneSecondary, whatsapp, email, address, hours, usdExchangeRate } = await getSiteSettings();
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", companyName, phonePrimary, phoneSecondary, whatsapp, email, address, hours, usdExchangeRate, ...fields },
    update: fields,
  });
  revalidatePath("/", "layout");
}

/** Turns the whole store's quote-only mode on or off (no prices, cart or checkout). */
export async function setQuoteOnlyMode(enabled: boolean) {
  await requireAdmin();
  await saveSettings({ quoteOnlyMode: enabled });
  return { enabled };
}

/** Changes the colours of the site, the panel and the emails. */
export async function saveSiteColors(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  await requireAdmin();
  const errors: Record<string, string[]> = {};
  for (const key of ["brand", "ink"]) {
    if (!HEX.test(String(formData.get(key)).toLowerCase())) errors[key] = ["Escreva a cor assim: #e04a00."];
  }
  if (Object.keys(errors).length > 0) return { errors };
  await saveSettings({ theme: readTheme({ brand: formData.get("brand"), ink: formData.get("ink") }) });
  return { message: "Cores guardadas. Já estão em todo o site." };
}
