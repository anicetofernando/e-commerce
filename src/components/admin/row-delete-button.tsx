import { Trash2 } from "lucide-react";

/** The same bin in every list of the panel. */
export function RowDeleteButton({ name, question, disabled, title = "Eliminar", onDelete }: { name: string; question: string; disabled?: boolean; title?: string; onDelete: () => void }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={`Eliminar ${name}`}
      disabled={disabled}
      onClick={() => {
        if (confirm(question)) onDelete();
      }}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
    >
      <Trash2 size={16} />
    </button>
  );
}
