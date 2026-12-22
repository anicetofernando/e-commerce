"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { storeFormImages } from "@/lib/upload-form";
import { ACTIVITY_KEYS, DEFAULT_HOME_CONTENT, readHomeContent } from "@/lib/home-content";

export type HomeContentFormState = { ok?: boolean; message?: string } | undefined;

const SIMPLE_FIELDS = [
  "activitiesEyebrow",
  "activitiesTitle",
  "activitiesIntro",
  "ctaBandTitle",
  "ctaBandText",
  "whyEyebrow",
  "whyTitle",
  "whyText",
  "stepsEyebrow",
  "stepsTitle",
  "stepsCta",
  "newsEyebrow",
  "newsTitle",
  "contactEyebrow",
  "contactTitle",
  "contactText",
] as const;

const text = (fd: FormData, name: string) => {
  const v = fd.get(name);
  return typeof v === "string" ? v : "";
};

/** Saves the home page texts; a field left empty goes back to the original text. */
export async function saveHomeContent(_prev: HomeContentFormState, fd: FormData): Promise<HomeContentFormState> {
  await requireAdmin();

  const raw: Record<string, unknown> = {};
  for (const f of SIMPLE_FIELDS) raw[f] = text(fd, f);
  raw.heroBadges = DEFAULT_HOME_CONTENT.heroBadges.map((_, i) => text(fd, `heroBadge_${i}`));
  raw.values = DEFAULT_HOME_CONTENT.values.map((_, i) => ({ title: text(fd, `value_${i}_title`), text: text(fd, `value_${i}_text`) }));
  raw.steps = DEFAULT_HOME_CONTENT.steps.map((_, i) => ({ title: text(fd, `step_${i}_title`), text: text(fd, `step_${i}_text`) }));

  const activities: Record<string, unknown> = {};
  for (const key of ACTIVITY_KEYS) {
    let image = fd.get(`act_${key}_imageDefault`) === "on" ? "" : text(fd, `act_${key}_imageCurrent`);
    const upload = await storeFormImages(fd, "pagina-inicial", 1, `act_${key}_image`);
    if ("error" in upload) return { message: `${DEFAULT_HOME_CONTENT.activities[key].title}: ${upload.error}` };
    if (upload.urls[0]) image = upload.urls[0];
    activities[key] = {
      title: text(fd, `act_${key}_title`),
      description: text(fd, `act_${key}_description`),
      cta: text(fd, `act_${key}_cta`),
      image,
      points: text(fd, `act_${key}_points`).split(/\r?\n/),
    };
  }
  raw.activities = activities;

  const content = readHomeContent(raw);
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
      homeContent: content,
    },
    update: { homeContent: content },
  });

  revalidatePath("/", "layout");
  return { ok: true, message: "Textos da página inicial guardados." };
}
