"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { storeFormImages } from "@/lib/upload-form";
import { ACTIVITY_KEYS, CONTACT_CARD_KEYS, DEFAULT_HOME_CONTENT, MAX_TESTIMONIALS, readHomeContent } from "@/lib/home-content";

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
  "promiseTitle",
  "aboutCta",
  "testimonialsEyebrow",
  "testimonialsTitle",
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
  raw.promises = DEFAULT_HOME_CONTENT.promises.map((_, i) => ({ title: text(fd, `promise_${i}_title`), text: text(fd, `promise_${i}_text`) }));

  /** The picture of one field: a new upload, the current one, or "" to go back to the original. */
  const image = async (name: string, label: string) => {
    const upload = await storeFormImages(fd, "pagina-inicial", 1, name);
    if ("error" in upload) return { error: `${label}: ${upload.error}` };
    if (upload.urls[0]) return { url: upload.urls[0] };
    return { url: fd.get(`${name}Default`) === "on" ? "" : text(fd, `${name}Current`) };
  };

  const activities: Record<string, unknown> = {};
  for (const key of ACTIVITY_KEYS) {
    const img = await image(`act_${key}_image`, DEFAULT_HOME_CONTENT.activities[key].title);
    if ("error" in img) return { message: img.error };
    activities[key] = {
      title: text(fd, `act_${key}_title`),
      description: text(fd, `act_${key}_description`),
      cta: text(fd, `act_${key}_cta`),
      image: img.url,
    };
  }
  raw.activities = activities;

  const about = await image("aboutImage", "Quem somos");
  if ("error" in about) return { message: about.error };
  raw.aboutImage = about.url;

  const cards: Record<string, unknown> = {};
  for (const key of CONTACT_CARD_KEYS) {
    const img = await image(`card_${key}_image`, `Cartão ${DEFAULT_HOME_CONTENT.contactCards[key].title}`);
    if ("error" in img) return { message: img.error };
    cards[key] = { title: text(fd, `card_${key}_title`), text: text(fd, `card_${key}_text`), cta: text(fd, `card_${key}_cta`), image: img.url };
  }
  raw.contactCards = cards;

  const who = fd.getAll("testimonial_a").map(String);
  const quotes = fd.getAll("testimonial_b").map(String);
  if (who.length > MAX_TESTIMONIALS) return { message: `Pode ter no máximo ${MAX_TESTIMONIALS} testemunhos.` };
  const half = who.findIndex((w, i) => Boolean(w.trim()) !== Boolean((quotes[i] ?? "").trim()));
  if (half >= 0) return { message: `Testemunho ${half + 1}: preencha o nome e o texto, ou apague os dois.` };
  raw.testimonials = who.map((w, i) => {
    const [name, ...role] = w.split(/\s+[—–-]\s+/);
    return { name, role: role.join(" — "), quote: quotes[i] ?? "" };
  });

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
