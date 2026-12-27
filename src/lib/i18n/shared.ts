/**
 * The site is written in Portuguese and every text is its own key: a text
 * with no translation (for example one edited in the admin) stays in
 * Portuguese instead of breaking the page.
 */
export type Lang = "pt" | "en";
export type Dictionary = Record<string, string>;
export type Translate = <T extends string | null | undefined>(text: T) => T;

export const LANG_COOKIE = "albimaq_lang";
export const isLang = (v: unknown): v is Lang => v === "pt" || v === "en";

/** Looks the text up ignoring the spaces around it, and keeps them. */
export function makeTranslate(dict: Dictionary | null): Translate {
  return ((text: string | null | undefined) => {
    if (!dict || !text) return text;
    const key = text.trim();
    const found = Object.hasOwn(dict, key) ? dict[key] : undefined;
    return found === undefined ? text : text.replace(key, () => found);
  }) as Translate;
}
