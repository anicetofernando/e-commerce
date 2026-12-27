import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LiveRefresh } from "@/components/ui/live-refresh";
import { prisma } from "@/lib/db";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Conversas — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminChatsPage() {
  const latest = await prisma.customerMessage.findMany({
    distinct: ["userId"],
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, company: true } } },
  });
  const unread = await prisma.customerMessage.groupBy({ by: ["userId"], where: { author: "CLIENTE", isRead: false }, _count: true });
  const count = new Map(unread.map((u) => [u.userId, u._count]));

  return (
    <div>
      <LiveRefresh seconds={30} />
      <AdminPageHeader title="Conversas com Clientes" description="Mensagens trocadas com cada cliente dentro do sistema. Para escrever primeiro, abra o cliente em Clientes." />
      <div className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-100 bg-white">
        {latest.map((m) => {
          const waiting = count.get(m.userId) ?? 0;
          return (
            <Link key={m.id} href={`/admin/conversas/${m.userId}`} className="flex items-center gap-4 px-4 py-3.5 hover:bg-ink-50 sm:px-5">
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate text-ink-900", waiting ? "font-bold" : "font-medium")}>
                  {m.user.name}
                  {m.user.company && <span className="font-normal text-ink-500"> · {m.user.company}</span>}
                </span>
                <span className="block truncate text-sm text-ink-500">
                  {m.author === "EMPRESA" && "Albimaq: "}
                  {m.body}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-xs text-ink-400">{formatDateTime(m.createdAt)}</span>
                {waiting > 0 && <span className="mt-1 inline-block min-w-5 rounded-full bg-brand-600 px-1.5 text-center text-xs font-bold text-white">{waiting}</span>}
              </span>
            </Link>
          );
        })}
        {latest.length === 0 && <p className="py-10 text-center text-sm text-ink-500">Ainda não há conversas.</p>}
      </div>
    </div>
  );
}
