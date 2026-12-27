import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { sendChatAsCompany } from "@/actions/customer-chat";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MessageComposer } from "@/components/quote/message-composer";
import { QuoteConversation } from "@/components/quote/quote-conversation";
import { LiveRefresh } from "@/components/ui/live-refresh";
import { prisma } from "@/lib/db";
import { uploadsAvailable } from "@/lib/uploads";

export const metadata: Metadata = { title: "Conversa — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminChatPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const customer = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, company: true, email: true, phone: true } });
  if (!customer) notFound();
  await prisma.customerMessage.updateMany({ where: { userId, author: "CLIENTE", isRead: false }, data: { isRead: true } });
  const messages = (await prisma.customerMessage.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 200 })).reverse();

  return (
    <div className="max-w-3xl">
      <LiveRefresh />
      <Link href="/admin/conversas" className="mb-2 inline-flex items-center gap-1 text-sm text-ink-500 hover:text-brand-600">
        <ArrowLeft size={14} /> Conversas
      </Link>
      <AdminPageHeader title={customer.name} description={[customer.company, customer.phone, customer.email].filter(Boolean).join(" · ")} />
      <p className="mb-4 text-sm">
        <Link href={`/admin/clientes/${customer.id}`} className="font-semibold text-brand-600 hover:underline">Ver ficha do cliente</Link>
      </p>
      <section className="rounded-xl border border-ink-100 bg-white p-4 sm:p-5">
        <QuoteConversation messages={messages} viewer="EMPRESA" scroll />
        <div className="mt-4 border-t border-ink-100 pt-4">
          <MessageComposer action={sendChatAsCompany.bind(null, customer.id)} placeholder="Escreva ao cliente…" photosEnabled={uploadsAvailable()} />
        </div>
      </section>
    </div>
  );
}
