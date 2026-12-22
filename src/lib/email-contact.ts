/**
 * Email templates are plain synchronous functions, so they cannot read the
 * site settings themselves. They write placeholders for the company's
 * contacts instead, and sendEmail fills them in from admin/definicoes just
 * before sending, so a phone or address changed in the panel shows in every
 * email from then on.
 */
export type ContactKey = "companyName" | "phonePrimary" | "phoneSecondary" | "whatsapp" | "email" | "address" | "hours";
type Format = "tel" | "digits";

export function contactToken(key: ContactKey, format?: Format) {
  return `%%${key}${format ? `:${format}` : ""}%%`;
}

export function fillContactTokens(html: string, contact: Record<ContactKey, string>) {
  return html.replace(/%%(\w+)(?::(tel|digits))?%%/g, (match, key: string, format?: Format) => {
    if (!(key in contact)) return match;
    const value = contact[key as ContactKey] ?? "";
    if (format === "tel") return value.replace(/\s/g, "");
    if (format === "digits") return value.replace(/\D/g, "");
    return value;
  });
}
