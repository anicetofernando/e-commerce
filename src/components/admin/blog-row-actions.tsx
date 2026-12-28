"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { EDIT_BUTTON } from "@/components/admin/row-edit-button";
import { deleteBlogPost } from "@/actions/admin-blog";

export function BlogRowActions({ id, title }: { id: string; title: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-1">
      <Link href={`/admin/blog/${id}`} className={EDIT_BUTTON}>
        <Pencil size={14} /> Editar
      </Link>
    <button
      type="button"
      disabled={isPending}
      title="Eliminar"
      onClick={() => {
        if (confirm(`Eliminar a notícia "${title}"?`)) {
          startTransition(() => deleteBlogPost(id));
        }
      }}
      className="flex h-8 w-8 items-center justify-center rounded-md text-ink-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
    >
      <Trash2 size={16} />
    </button>
    </div>
  );
}
