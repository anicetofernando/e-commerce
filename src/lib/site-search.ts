import "server-only";
import { mediaPicture } from "@/lib/gallery";
import { getBlogPosts, getBrandsWithModels, getCategories, getGalleryAlbums, getSiteSettings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { EQUIPMENT_TYPE_LABELS } from "@/lib/constants";
import { SERVICE_KEYS } from "@/lib/pages-content";
import { ACTIVITY_KEYS, ACTIVITY_LINKS } from "@/lib/home-content";
import { excerpt, searchEntries, type SearchEntry } from "@/lib/search-text";

export type SearchGroup = { title: string; entries: SearchEntry[] };

/** Everything on the website besides the parts: machines, services, brands, news and pages. */
export async function searchSite(q: string): Promise<SearchGroup[]> {
  const tr = await getT();
  const [settings, categories, brands, posts, albums] = await Promise.all([getSiteSettings(), getCategories(), getBrandsWithModels(), getBlogPosts(), getGalleryAlbums()]);
  const { pagesContent: pages, servicesContent: services, homeContent: home } = settings;

  // Found in either language, shown in the one of the page.
  const entry = (kind: string, title: string, href: string, texts: string[] = [], image = "", between = " "): SearchEntry => ({
    kind: tr(kind),
    title: tr(title),
    href,
    text: texts.filter(Boolean).map((t) => tr(t)).join(between),
    image,
    more: [kind, title, ...texts].join(" "),
  });
  const fill = (text: string) => text.replaceAll("{empresa}", settings.companyName).replaceAll("{email}", settings.email);
  const list = <T extends { name: string; description: string; specs: string[] }>(kind: string, href: string, items: T[], extra: (item: T) => string[]) =>
    items.map((x) => entry(kind, x.name, href, [...extra(x), x.description, ...x.specs], (x as { image?: string }).image, " · "));

  const groups: SearchGroup[] = [
    {
      title: "Máquinas e serviços",
      entries: [
        ...ACTIVITY_KEYS.map((k) => entry("Serviço", home.activities[k].title, ACTIVITY_LINKS[k], [home.activities[k].description])),
        ...SERVICE_KEYS.map((k) => entry("Serviço", pages.services.items[k].title, `/servicos/${k}`, [pages.services.items[k].description])),
        entry("Serviço", services.partsTitle, "/loja", [services.partsDescription]),
        ...list("Aluguer de máquinas", "/servicos/aluguer#lista", services.machines, (m) => [m.kind, m.capacity]),
        ...list("Transporte de máquinas", "/servicos/transporte#lista", services.transport, (t) => [t.capacity]),
        ...list("Oficina", "/servicos/manutencao#lista", services.trades, () => []),
      ],
    },
    {
      title: "Categorias e marcas",
      entries: [
        ...categories.map((c) => entry("Categoria", c.name, `/loja?categoria=${c.slug}`, [c.description ?? ""], c.imageUrl ?? "")),
        ...brands.map((b) => entry("Marca", b.name, `/loja?marca=${b.slug}`, [b.origin ?? ""])),
        ...brands.flatMap((b) =>
          b.machineModels.map((m) => entry("Modelo", `${b.name} ${m.name}`, `/loja?marca=${b.slug}&modelo=${m.id}`, [EQUIPMENT_TYPE_LABELS[m.type] ?? ""])),
        ),
      ],
    },
    {
      title: "Notícias",
      entries: posts.map((p) => entry("Notícia", p.title, `/blog/${p.slug}`, [p.excerpt, p.content.replace(/<[^>]+>/g, " "), p.category, p.author], p.coverImageUrl)),
    },
    {
      title: "Galeria",
      entries: albums.map((a) => entry("Galeria", a.title, "/galeria", [a.description, a.category], mediaPicture(a.photos[0]))),
    },
    {
      title: "Páginas",
      entries: [
        entry("Página", pages.about.title, "/sobre", [pages.about.storyTitle, ...pages.about.story, ...pages.about.values.flatMap((v) => [v.title, v.text])]),
        ...pages.faq.items.map((f) => entry("Perguntas Frequentes", f.question, "/sobre#perguntas", [f.answer])),
        entry("Página", pages.contact.title, "/contacto", [pages.contact.intro, settings.address, settings.phonePrimary, settings.phoneSecondary, settings.email, settings.hours]),
        entry("Página", "Pedir Cotação", "/cotacao", ["Peça, aluguer, transporte ou reparação: respondemos com o preço."]),
        entry("Página", "Marcas", "/marcas"),
        ...pages.terms.sections.map((s) => entry(pages.terms.title, s.title, "/termos-condicoes", [fill(s.text)])),
        ...pages.privacy.sections.map((s) => entry(pages.privacy.title, s.title, "/politica-privacidade", [fill(s.text)])),
      ],
    },
  ];

  return groups
    .map(({ title, entries }) => {
      const seen = new Set<string>();
      const found = searchEntries(entries, q).filter((e) => !seen.has(e.href + e.title) && seen.add(e.href + e.title));
      return { title, entries: found.slice(0, 24).map((e) => ({ ...e, text: excerpt(e.text, q) })) };
    })
    .filter((g) => g.entries.length > 0);
}
