/** JSON that keeps dates as dates. */
export const encode = (value: unknown) =>
  JSON.stringify({ value }, function (this: Record<string, unknown>, key, v) {
    const raw = this[key];
    return raw instanceof Date ? { $date: raw.getTime() } : v;
  });

export const decode = <T>(text: string): T =>
  JSON.parse(text, (_, v) => (v && typeof v === "object" && typeof v.$date === "number" ? new Date(v.$date) : v)).value;
