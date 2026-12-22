"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { storeFormImages } from "@/lib/upload-form";
import { DEFAULT_PAGES_CONTENT, MAX_FAQ, SERVICE_KEYS, readPagesContent, toParagraphs } from "@/lib/pages-content";

export type PagesContentFormState = { ok?: boolean; message?: string } | undefined;

const text = (fd: FormData, name: string) => {
  const v = fd.get(name);
  return typeof v === "string" ? v : "";
};
const all = (fd: FormData, name: string) => fd.getAll(name).map((v) => (typeof v === "string" ? v : ""));

/** Saves the Sobre Nós, Serviços and FAQ texts; an empty field goes back to the original text. */
export async function savePagesContent(_prev: PagesContentFormState, fd: FormData): Promise<PagesContentFormState> {
  await requireAdmin();

  const services: Record<string, unknown> = {};
  for (const key of SERVICE_KEYS) {
    let image = fd.get(`svc_${key}_imageDefault`) === "on" ? "" : text(fd, `svc_${key}_imageCurrent`);
    const upload = await storeFormImages(fd, "paginas", 1, `svc_${key}_image`);
    if ("error" in upload) return { message: `${DEFAULT_PAGES_CONTENT.services.items[key].title}: ${upload.error}` };
    if (upload.urls[0]) image = upload.urls[0];
    services[key] = {
      title: text(fd, `svc_${key}_title`),
      description: text(fd, `svc_${key}_description`),
      imageAlt: text(fd, `svc_${key}_imageAlt`),
      button: text(fd, `svc_${key}_button`),
      image,
    };
  }

  const questions = all(fd, "faq_question");
  const answers = all(fd, "faq_answer");
  if (questions.length > MAX_FAQ) return { message: `Pode ter no máximo ${MAX_FAQ} perguntas.` };
  const half = questions.findIndex((q, i) => Boolean(q.trim()) !== Boolean((answers[i] ?? "").trim()));
  if (half >= 0) return { message: `Pergunta ${half + 1}: preencha a pergunta e a resposta, ou apague as duas.` };

  const content = readPagesContent({
    about: {
      eyebrow: text(fd, "about_eyebrow"),
      title: text(fd, "about_title"),
      storyTitle: text(fd, "about_storyTitle"),
      story: toParagraphs(text(fd, "about_story")),
      button: text(fd, "about_button"),
      valuesTitle: text(fd, "about_valuesTitle"),
      values: DEFAULT_PAGES_CONTENT.about.values.map((_, i) => ({
        title: text(fd, `about_value_${i}_title`),
        text: text(fd, `about_value_${i}_text`),
      })),
    },
    services: {
      eyebrow: text(fd, "services_eyebrow"),
      title: text(fd, "services_title"),
      intro: text(fd, "services_intro"),
      items: services,
    },
    faq: {
      title: text(fd, "faq_title"),
      intro: text(fd, "faq_intro"),
      items: questions.map((question, i) => ({ question, answer: answers[i] ?? "" })),
    },
  });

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
      pagesContent: content,
    },
    update: { pagesContent: content },
  });

  revalidatePath("/", "layout");
  return { ok: true, message: "Textos das páginas guardados." };
}
