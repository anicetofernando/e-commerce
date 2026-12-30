"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { itemSlug, readServicesContent, SERVICES_EDITION } from "@/lib/services-content";

export type ServicesFormState = { ok?: boolean; message?: string } | undefined;

const LISTS = { machines: "Máquinas", transport: "Transporte", trades: "Oficina", photos: "Fotos das peças" } as const;

/** Saves the machines, transport equipment, workshop trades and photos of parts. */
export async function saveServicesContent(_prev: ServicesFormState, fd: FormData): Promise<ServicesFormState> {
  await requireAdmin();
  const raw: Record<string, unknown> = {};
  for (const [key, value] of fd.entries()) if (typeof value === "string" && !key.startsWith("$")) raw[key] = value;

  for (const [key, label] of Object.entries(LISTS)) {
    let list: unknown;
    try {
      list = JSON.parse(String(raw[key] ?? ""));
    } catch {
      return { message: "Não foi possível ler a lista. Recarregue a página e tente de novo." };
    }
    if (!Array.isArray(list)) return { message: "Não foi possível ler a lista. Recarregue a página e tente de novo." };
    const nameless = list.findIndex((i) => !String(i?.name ?? "").trim());
    if (nameless >= 0) return { message: `${label}, item ${nameless + 1}: escreva o nome ou apague o item.` };
    const pictureless = key === "photos" ? list.findIndex((i) => !String(i?.image ?? "").trim()) : -1;
    if (pictureless >= 0) return { message: `${label}, item ${pictureless + 1}: falta a foto.` };
    // The name is the address of the form with the item chosen, so two cannot be the same.
    const names = key === "photos" ? [] : list.map((i) => itemSlug({ name: String(i.name) }));
    const twice = names.findIndex((n, i) => names.indexOf(n) !== i);
    if (twice >= 0) return { message: `${label}: já existe outro item chamado “${String(list[twice].name)}”.` };
    raw[key] = list;
  }

  const servicesContent = readServicesContent({ ...raw, edition: SERVICES_EDITION });
  const s = await getSiteSettings();
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      companyName: s.companyName,
      phonePrimary: s.phonePrimary,
      phoneSecondary: s.phoneSecondary,
      whatsapp: s.whatsapp,
      email: s.email,
      address: s.address,
      hours: s.hours,
      usdExchangeRate: s.usdExchangeRate,
      servicesContent,
    },
    update: { servicesContent },
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Serviços guardados." };
}
