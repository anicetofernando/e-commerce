"use client";

import { useTransition } from "react";
import { DataTable } from "@/components/admin/data-table";
import { RowDeleteButton } from "@/components/admin/row-delete-button";
import { deleteNewsletterSubscriber } from "@/actions/newsletter";
import { formatDateTime } from "@/lib/utils";

type Subscriber = { id: string; email: string; createdAt: Date };

export function NewsletterSubscriberList({ subscribers }: { subscribers: Subscriber[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <DataTable
      columns={[{ label: "Email" }, { label: "Subscrito em", from: "sm" }, { label: "Ações", align: "right" }]}
      empty="Ainda não há subscritores."
      rows={subscribers.map((s) => ({
        id: s.id,
        cells: [
          <span key="n" className="font-medium break-all text-ink-900">{s.email}</span>,
          formatDateTime(s.createdAt),
          <div key="a" className="flex justify-end">
            <RowDeleteButton name={s.email} question={`Remover ${s.email} da newsletter?`} disabled={isPending} onDelete={() => startTransition(() => deleteNewsletterSubscriber(s.id))} />
          </div>,
        ],
      }))}
    />
  );
}
