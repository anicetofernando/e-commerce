/** Ordering of the lists: in the browser, or by the server for lists cut in pages (`?ordenar=nome`, `?ordenar=-nome`). */
export type Order = { key: string; desc: boolean } | null;
export type SortValue = string | number | null | undefined;

/** First click up, second down, third back to the usual order. */
export function nextOrder(current: Order, key: string): Order {
  if (current?.key !== key) return { key, desc: false };
  return current.desc ? null : { key, desc: true };
}

export function readOrder(value: string | null | undefined): Order {
  const key = value?.replace(/^-/, "");
  return key ? { key, desc: value!.startsWith("-") } : null;
}

/** Empty values always come last. */
export function compareValues(a: SortValue, b: SortValue, desc: boolean): number {
  const none = (v: SortValue) => v === null || v === undefined || v === "" || v === "—";
  if (none(a) || none(b)) return Number(none(a)) - Number(none(b));
  const up = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "pt", { numeric: true, sensitivity: "base" });
  return desc ? -up : up;
}

/** The database order for `?ordenar=`; names that are not in the list are ignored. */
export function serverOrder<T>(value: string | undefined, columns: Record<string, (dir: "asc" | "desc") => T>, usual: T): T {
  const order = readOrder(value);
  if (!order || !Object.hasOwn(columns, order.key)) return usual;
  return columns[order.key](order.desc ? "desc" : "asc");
}
