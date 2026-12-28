"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { compareValues, nextOrder, readOrder, type Order, type SortValue } from "@/lib/table-order";
import { cn } from "@/lib/utils";

type Column = {
  label: string;
  align?: "right";
  className?: string;
  /** Lists cut in pages are ordered by the server, under this name in the address. */
  order?: string;
  /** Stays in sight on the right while the table slides: the buttons of the row ("sm": not on phones, when they are wide). */
  pinned?: boolean | "sm";
};
type Row = {
  id: string;
  cells: ReactNode[];
  /** What each column is ordered by; plain texts and numbers need none. A column without values has no arrows. */
  sort?: SortValue[];
  /** Opens under the row: the edit form, the models of a brand… */
  detail?: ReactNode;
  /** Something new here. */
  highlight?: boolean;
};

/** The table used by every list of the panel and of the customer account: slides sideways when it does not fit, and is ordered by its headings. */
export function DataTable({ columns, rows, empty, nested = false }: { columns: Column[]; rows: Row[]; empty?: ReactNode; /** Inside another table's row or a card. */ nested?: boolean }) {
  const [order, setOrder] = useState<Order>(null);
  /** The table is wider than its place, so it slides. */
  const [slides, setSlides] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLTableElement>(null);
  useEffect(() => {
    if (!frame.current || !table.current) return;
    const watch = new ResizeObserver(() => setSlides((table.current?.offsetWidth ?? 0) > (frame.current?.clientWidth ?? 0) + 1));
    watch.observe(frame.current);
    watch.observe(table.current);
    return () => watch.disconnect();
  }, [rows.length === 0]); // eslint-disable-line react-hooks/exhaustive-deps -- the table only exists with rows

  const value = (r: Row, i: number): SortValue => {
    const cell = r.cells[i];
    return r.sort?.[i] ?? (typeof cell === "string" || typeof cell === "number" ? cell : null);
  };
  const byServer = columns.some((c) => c.order);
  const sortable = (i: number) => (byServer ? Boolean(columns[i].order) : !columns[i].pinned && rows.length > 1 && rows.some((r) => value(r, i) !== null));
  const column = order ? Number(order.key) : -1;
  const shown = !byServer && order ? [...rows].sort((a, b) => compareValues(value(a, column), value(b, column), order.desc)) : rows;

  const cell = (c: Column) =>
    cn(
      nested ? "px-3" : "px-3 sm:px-4",
      c.align === "right" && "text-right",
      c.pinned === "sm" && "sm:sticky sm:right-0 sm:z-[1] sm:bg-inherit",
      c.pinned === true && "sticky right-0 z-[1] bg-inherit",
      c.pinned && slides && (c.pinned === "sm" ? "sm:shadow-[-8px_0_8px_-8px_rgb(15_23_42/0.25)]" : "shadow-[-8px_0_8px_-8px_rgb(15_23_42/0.25)]"),
      c.className,
    );

  if (rows.length === 0) {
    return (
      <div className={cn("bg-white px-5 py-10 text-center text-sm text-ink-500", nested ? "rounded-lg border border-ink-200" : "rounded-xl border border-ink-100")}>
        {empty ?? "Ainda não há nada nesta lista."}
      </div>
    );
  }
  return (
    <div className={cn("@container overflow-hidden bg-white", nested ? "rounded-lg border border-ink-200" : "rounded-xl border border-ink-100")}>
      <div ref={frame} className="overflow-x-auto">
        <table ref={table} className="w-full text-left text-sm">
          <thead>
            <tr className="bg-ink-50 text-xs text-ink-600">
              {columns.map((c, i) => {
                const key = String(i);
                return (
                  <th
                    key={c.label}
                    scope="col"
                    aria-sort={!byServer && order?.key === key ? (order.desc ? "descending" : "ascending") : undefined}
                    className={cn("font-semibold whitespace-nowrap", cell(c), !sortable(i) && "py-3")}
                  >
                    {!sortable(i) ? (
                      c.label
                    ) : c.order ? (
                      <OrderLink name={c.order} label={c.label} />
                    ) : (
                      <button type="button" onClick={() => setOrder(nextOrder(order, key))} className={HEADING}>
                        {c.label} <Arrow order={order?.key === key ? order : null} />
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <Fragment key={r.id}>
                <tr className={cn("border-t border-ink-100", r.highlight ? "bg-brand-50" : "bg-white")}>
                  {columns.map((c, i) => (
                    <td key={c.label} className={cn("py-2.5 align-middle text-ink-600", cell(c))}>{r.cells[i]}</td>
                  ))}
                </tr>
                {r.detail && (
                  <tr>
                    <td colSpan={columns.length} className="p-0">
                      {/* As wide as what is seen, not as the whole table. */}
                      <div className="sticky left-0 w-[100cqw]">{r.detail}</div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const HEADING = "inline-flex h-10 items-center gap-1 font-semibold hover:text-brand-700";

function Arrow({ order }: { order: Order }) {
  const Icon = !order ? ChevronsUpDown : order.desc ? ArrowDown : ArrowUp;
  return <Icon size={14} aria-hidden className={order ? "text-brand-600" : "text-ink-400"} />;
}

/** Keeps the filters in the address and goes back to the first page. */
function OrderLink({ name, label }: { name: string; label: string }) {
  const pathname = usePathname();
  const params = new URLSearchParams(useSearchParams());
  const current = readOrder(params.get("ordenar"));
  const next = nextOrder(current, name);
  if (next) params.set("ordenar", `${next.desc ? "-" : ""}${next.key}`);
  else params.delete("ordenar");
  params.delete("pagina");
  return (
    <Link href={params.size > 0 ? `${pathname}?${params}` : pathname} replace scroll={false} className={HEADING}>
      {label} <Arrow order={current?.key === name ? current : null} />
    </Link>
  );
}

export function StatusPill({ on, yes = "Ativo", no = "Inativo" }: { on: boolean; yes?: string; no?: string }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", on ? "bg-green-50 text-green-700" : "bg-ink-100 text-ink-600")}>
      {on ? yes : no}
    </span>
  );
}
