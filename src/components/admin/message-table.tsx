"use client";

import { useState, useTransition } from "react";
import { Trash2, Mail, MailOpen } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { EDIT_BUTTON } from "@/components/admin/row-edit-button";
import { cn, formatDateTime } from "@/lib/utils";
import { markMessageRead, deleteMessage } from "@/actions/admin-messages";

type Message = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
};

export function MessageTable({ messages }: { messages: Message[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <DataTable
      columns={[{ label: "Assunto" }, { label: "Quem escreveu", from: "sm" }, { label: "Data", from: "md" }, { label: "Estado", from: "sm" }, { label: "Ações", align: "right" }]}
      empty="Nenhuma mensagem encontrada."
      rows={messages.map((m) => ({
        id: m.id,
        cells: [
          <div key="n">
            <p className={cn("text-ink-900", m.isRead ? "font-medium" : "font-bold")}>{m.subject}</p>
            <p className="text-xs text-ink-500 sm:hidden">{m.name}</p>
          </div>,
          <div key="w">
            <p>{m.name}</p>
            <p className="text-xs break-all text-ink-500">{m.email}</p>
          </div>,
          <span key="d" className="whitespace-nowrap">{formatDateTime(m.createdAt)}</span>,
          <span key="s" className={cn("rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", m.isRead ? "bg-ink-100 text-ink-600" : "bg-brand-50 text-brand-700")}>
            {m.isRead ? "Lida" : "Por ler"}
          </span>,
          <button key="a" type="button" aria-expanded={openId === m.id} onClick={() => setOpenId(openId === m.id ? null : m.id)} className={EDIT_BUTTON}>
            {openId === m.id ? "Fechar" : "Abrir"}
          </button>,
        ],
        detail: openId === m.id && (
        <div className="bg-ink-50/60 px-4 py-4">
          <p className="text-sm whitespace-pre-wrap text-ink-700">{m.message}</p>
          {m.phone && <p className="mt-3 text-sm text-ink-500">Telefone: {m.phone}</p>}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => startTransition(() => markMessageRead(m.id, !m.isRead))}
              className="flex items-center gap-1.5 rounded-md border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:opacity-50"
            >
              {m.isRead ? <Mail size={14} /> : <MailOpen size={14} />}
              {m.isRead ? "Marcar como não lida" : "Marcar como lida"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                if (confirm("Eliminar esta mensagem?")) {
                  startTransition(() => deleteMessage(m.id));
                }
              }}
              className="flex items-center gap-1.5 rounded-md border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 size={14} /> Eliminar
            </button>
            <a
              href={`mailto:${m.email}`}
              className="ml-auto text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Responder por email →
            </a>
          </div>
        </div>
        ),
      }))}
    />
  );
}
