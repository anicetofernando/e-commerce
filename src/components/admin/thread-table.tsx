import Link from "next/link";
import { DataTable } from "@/components/admin/data-table";
import { EDIT_BUTTON } from "@/components/admin/row-edit-button";
import { TOPIC_KIND_LABELS, type Thread } from "@/lib/chat-topics";
import { cn, formatDateTime } from "@/lib/utils";

/** Conversations with their subject; those waiting for an answer come in bold. */
export function ThreadTable({ threads, withCustomer = false }: { threads: Thread[]; withCustomer?: boolean }) {
  const customer = withCustomer ? [{ label: "Cliente" }] : [];
  return (
    <DataTable
      columns={[...customer, { label: "Assunto", from: withCustomer ? "sm" : undefined }, { label: "Última mensagem", from: "lg" }, { label: "Data", from: "md" }, { label: "Ações", align: "right" }]}
      empty="Ainda não há conversas."
      rows={threads.map((t) => {
        const subject = (
          <div key="t" className="max-w-xs">
            <p className="text-xs font-semibold text-brand-700">{t.kind ? TOPIC_KIND_LABELS[t.kind] : "Sem assunto"}</p>
            <p className={cn("text-ink-900", t.adminUnread && !withCustomer && "font-bold")}>{t.name}</p>
          </div>
        );
        return {
          id: t.id,
          className: t.adminUnread ? "bg-brand-50/40" : undefined,
          cells: [
            ...(withCustomer
              ? [
                  <div key="c">
                    <p className={cn("text-ink-900", t.adminUnread ? "font-bold" : "font-medium")}>
                      {t.customer}
                      {t.adminUnread && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">Nova</span>}
                    </p>
                    {t.company && <p className="text-xs text-ink-500">{t.company}</p>}
                    <div className="mt-1 sm:hidden">{subject}</div>
                  </div>,
                ]
              : []),
            subject,
            <p key="m" className="line-clamp-2 max-w-sm">{t.fromCompany && "Albimaq: "}{t.body}</p>,
            <span key="d" className="whitespace-nowrap">{formatDateTime(t.date)}</span>,
            <Link key="a" href={t.adminHref} className={EDIT_BUTTON} aria-label={`Abrir a conversa de ${t.customer} sobre ${t.name}`}>Abrir</Link>,
          ],
        };
      })}
    />
  );
}
