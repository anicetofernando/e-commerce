import type { Lang } from "@/lib/i18n/shared";

/** The first articles were saved with the drawing of a parts category: show a photo of the same subject. */
const PHOTOS: Record<string, string> = {
  filtros: "/images/pecas/filtros-oleo.webp",
  hidraulica: "/images/hero-photos/hidraulica.jpg",
  rodagem: "/images/hero-photos/rodagem.jpg",
  motor: "/images/hero-photos/motor.jpg",
  travoes: "/images/hero-photos/travoes.jpg",
};
export function newsPhoto(url: string) {
  const drawing = url.match(/^\/images\/categories\/([\w-]+)\.svg$/);
  return drawing ? (PHOTOS[drawing[1]] ?? "/images/empresa/reparacao.jpg") : url;
}

export const newsDate = (date: Date, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Maputo" }).format(date);

export type NewsBlock = { kind: "p" | "h"; text: string } | { kind: "list"; items: string[] };

/** Article as typed in the admin: blank line = new paragraph, "## " = subtitle, "- " = list. */
export function newsBlocks(content: string): NewsBlock[] {
  return content
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .flatMap((b): NewsBlock[] => {
      const rows = b.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
      if (rows.every((r) => /^[-•] /.test(r))) return [{ kind: "list", items: rows.map((r) => r.slice(2).trim()) }];
      if (/^#{1,3} /.test(rows[0])) {
        const rest = rows.slice(1).join(" ");
        return [{ kind: "h", text: rows[0].replace(/^#+ /, "") }, ...(rest ? [{ kind: "p" as const, text: rest }] : [])];
      }
      return [{ kind: "p", text: rows.join(" ") }];
    });
}
