import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** `from`: the column only shows from that screen width up, so phones see the essential. */
type Column = { label: string; from?: "sm" | "md" | "lg"; align?: "right"; className?: string };
type Row = { id: string; cells: ReactNode[]; /** Opens under the row: the edit form, the models of a brand… */ detail?: ReactNode; className?: string };

const FROM = { sm: "hidden sm:table-cell", md: "hidden md:table-cell", lg: "hidden lg:table-cell" };

/** The table used by every list of the panel. */
export function DataTable({ columns, rows, empty, nested = false }: { columns: Column[]; rows: Row[]; empty?: ReactNode; /** Inside another table's row. */ nested?: boolean }) {
  const cell = (c: Column) => cn(nested ? "px-3" : "px-2 sm:px-4", c.from && FROM[c.from], c.align === "right" && "text-right", c.className);
  return (
    <div className={cn("overflow-hidden bg-white", nested ? "rounded-lg border border-ink-200" : "rounded-xl border border-ink-100")}>
      {rows.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-ink-500">{empty ?? "Ainda não há nada nesta lista."}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-50">
              <tr className="text-xs text-ink-600">
                {columns.map((c) => (
                  <th key={c.label} scope="col" className={cn("py-3 font-semibold whitespace-nowrap", cell(c))}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Fragment key={r.id}>
                  <tr className={cn("border-t border-ink-100", r.className)}>
                    {columns.map((c, i) => (
                      <td key={c.label} className={cn("py-2.5 align-middle text-ink-600", cell(c))}>{r.cells[i]}</td>
                    ))}
                  </tr>
                  {r.detail && (
                    <tr>
                      <td colSpan={columns.length} className="p-0">{r.detail}</td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function StatusPill({ on, yes = "Ativo", no = "Inativo" }: { on: boolean; yes?: string; no?: string }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", on ? "bg-green-50 text-green-700" : "bg-ink-100 text-ink-600")}>
      {on ? yes : no}
    </span>
  );
}
