import { Pencil, X } from "lucide-react";

export const EDIT_BUTTON =
  "mr-1 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-ink-200 bg-white px-2.5 text-sm font-medium text-ink-700 hover:border-brand-500 hover:text-brand-600";

/** The same visible "Editar" in every list of the panel. */
export function RowEditButton({ open, name, onClick }: { open: boolean; name: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-label={`${open ? "Fechar" : "Editar"} ${name}`} className={EDIT_BUTTON}>
      {open ? <X size={14} /> : <Pencil size={14} />} {open ? "Fechar" : "Editar"}
    </button>
  );
}
