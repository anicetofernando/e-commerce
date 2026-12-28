/** Lowercase, no accents: "Hidráulico" and "hidraulico" are the same word. */
export function plain(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** The words of a search. Plurals are trimmed, so "filtros" also finds "filtro". */
export function searchWords(q: string) {
  return plain(q)
    .split(/[^\p{L}\p{N}.\-/]+/u)
    .filter(Boolean)
    .slice(0, 8)
    .map((w) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w));
}

export type SearchEntry = {
  title: string;
  href: string;
  /** What kind of thing it is, shown over the title. */
  kind: string;
  text: string;
  image?: string;
  /** Words that also find it but are not shown, such as the other language. */
  more?: string;
};

/** The entries with every word searched, the ones that have them in the title first. */
export function searchEntries<T extends SearchEntry>(entries: T[], q: string): T[] {
  const words = searchWords(q);
  if (words.length === 0) return [];
  return entries
    .map((entry) => {
      const title = plain(entry.title);
      const all = `${title} ${plain(`${entry.text} ${entry.more ?? ""}`)}`;
      if (!words.every((w) => all.includes(w))) return { entry, score: 0 };
      return { entry, score: 1 + words.filter((w) => title.includes(w)).length };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.entry);
}

/** The part of a long text where the search was found. */
export function excerpt(text: string, q: string, size = 170) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= size) return clean;
  const found = searchWords(q).map((w) => plain(clean).indexOf(w)).filter((i) => i >= 0);
  const at = found.length > 0 ? Math.min(...found) : 0;
  let from = Math.max(0, at - 50);
  if (from > 0) from = clean.indexOf(" ", from) + 1;
  const end = clean.lastIndexOf(" ", from + size);
  return `${from > 0 ? "…" : ""}${clean.slice(from, end > from ? end : from + size)}${from + size < clean.length ? "…" : ""}`;
}
