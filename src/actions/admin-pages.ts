"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { storeFormImages } from "@/lib/upload-form";
import { DEFAULT_PAGES_CONTENT, MAX_FAQ, MAX_LEGAL_SECTIONS, SERVICE_KEYS, readPagesContent, toParagraphs } from "@/lib/pages-content";

export type PagesContentFormState = { ok?: boolean; message?: string } | undefined;

const text = (fd: FormData, name: string) => {
  const v = fd.get(name);
  return typeof v === "string" ? v : "";
};
const all = (fd: FormData, name: string) => fd.getAll(name).map((v) => (typeof v === "string" ? v : ""));

/** Saves the texts of the site pages and footer; an empty field goes back to the original text. */
export async function savePagesContent(_prev: PagesContentFormState, fd: FormData): Promise<PagesContentFormState> {
  await requireAdmin();

  /** One picture field: a new upload, the current one, or "" to go back to the original. */
  const picture = async (name: string, label: string) => {
    const upload = await storeFormImages(fd, "paginas", 1, name);
    if ("error" in upload) return { error: `${label}: ${upload.error}` };
    if (upload.urls[0]) return { url: upload.urls[0] };
    return { url: fd.get(`${name}Default`) === "on" ? "" : text(fd, `${name}Current`) };
  };

  const aboutImage = await picture("about_image", "Sobre Nós");
  if ("error" in aboutImage) return { message: aboutImage.error };

  const services: Record<string, unknown> = {};
  for (const key of SERVICE_KEYS) {
    const label = DEFAULT_PAGES_CONTENT.services.items[key].title;
    const image = await picture(`svc_${key}_image`, label);
    if ("error" in image) return { message: image.error };
    const banner = await picture(`svc_${key}_banner`, label);
    if ("error" in banner) return { message: banner.error };
    const photos: string[] = [];
    for (let i = 0; i < DEFAULT_PAGES_CONTENT.services.items[key].photos.length; i++) {
      const photo = await picture(`svc_${key}_photo${i}`, label);
      if ("error" in photo) return { message: photo.error };
      photos.push(photo.url);
    }
    services[key] = {
      banner: banner.url,
      photos,
      details: text(fd, `svc_${key}_details`).split("\n"),
      title: text(fd, `svc_${key}_title`),
      description: text(fd, `svc_${key}_description`),
      imageAlt: text(fd, `svc_${key}_imageAlt`),
      button: text(fd, `svc_${key}_button`),
      image: image.url,
    };
  }

  const pairs = (name: string, max: number, label: string) => {
    const a = all(fd, `${name}_a`);
    const b = all(fd, `${name}_b`);
    if (a.length > max) return { error: `Pode ter no máximo ${max} (${label}).` };
    const half = a.findIndex((x, i) => Boolean(x.trim()) !== Boolean((b[i] ?? "").trim()));
    if (half >= 0) return { error: `${label} ${half + 1}: preencha o título e o texto, ou apague os dois.` };
    return { items: a.map((x, i) => ({ a: x, b: b[i] ?? "" })) };
  };
  const faq = pairs("faq", MAX_FAQ, "Pergunta");
  if ("error" in faq) return { message: faq.error };
  const terms = pairs("terms_section", MAX_LEGAL_SECTIONS, "Termos, secção");
  if ("error" in terms) return { message: terms.error };
  const privacy = pairs("privacy_section", MAX_LEGAL_SECTIONS, "Privacidade, secção");
  if ("error" in privacy) return { message: privacy.error };

  const content = readPagesContent({
    about: {
      title: text(fd, "about_title"),
      storyTitle: text(fd, "about_storyTitle"),
      story: toParagraphs(text(fd, "about_story")),
      button: text(fd, "about_button"),
      image: aboutImage.url,
      valuesTitle: text(fd, "about_valuesTitle"),
      values: DEFAULT_PAGES_CONTENT.about.values.map((_, i) => ({
        title: text(fd, `about_value_${i}_title`),
        text: text(fd, `about_value_${i}_text`),
      })),
    },
    services: {
      title: text(fd, "services_title"),
      intro: text(fd, "services_intro"),
      items: services,
    },
    faq: {
      title: text(fd, "faq_title"),
      intro: text(fd, "faq_intro"),
      items: faq.items.map((p) => ({ question: p.a, answer: p.b })),
    },
    contact: {
      title: text(fd, "contact_title"),
      intro: text(fd, "contact_intro"),
      formTitle: text(fd, "contact_formTitle"),
      infoTitle: text(fd, "contact_infoTitle"),
      whatsappTitle: text(fd, "contact_whatsappTitle"),
      whatsappText: text(fd, "contact_whatsappText"),
    },
    terms: {
      title: text(fd, "terms_title"),
      updated: text(fd, "terms_updated"),
      sections: terms.items.map((p) => ({ title: p.a, text: p.b })),
    },
    privacy: {
      title: text(fd, "privacy_title"),
      updated: text(fd, "privacy_updated"),
      sections: privacy.items.map((p) => ({ title: p.a, text: p.b })),
    },
    footer: {
      institutionalTitle: text(fd, "footer_institutionalTitle"),
      categoriesTitle: text(fd, "footer_categoriesTitle"),
      contactsTitle: text(fd, "footer_contactsTitle"),
      newsletterTitle: text(fd, "footer_newsletterTitle"),
      newsletterText: text(fd, "footer_newsletterText"),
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
