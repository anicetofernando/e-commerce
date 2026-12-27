import type { Metadata } from "next";
import { sendChatAsCustomer } from "@/actions/customer-chat";
import { MessageComposer } from "@/components/quote/message-composer";
import { QuoteConversation } from "@/components/quote/quote-conversation";
import { LiveRefresh } from "@/components/ui/live-refresh";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { uploadsAvailable } from "@/lib/uploads";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Mensagens") };
}
export const dynamic = "force-dynamic";

export default async function CustomerMessagesPage() {
  const tr = await getT();
  const user = await requireUser();
  await prisma.customerMessage.updateMany({ where: { userId: user.id, author: "EMPRESA", isRead: false }, data: { isRead: true } });
  const messages = (await prisma.customerMessage.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 200 })).reverse();

  return (
    <div>
      <LiveRefresh />
      <h1 className="text-2xl font-bold text-ink-900">{tr("Mensagens")}</h1>
      <p className="mt-1 mb-6 text-sm text-ink-500">{tr("Fale directamente com a equipa da Albimaq. Avisamos por email quando respondermos.")}</p>
      <section className="rounded-xl border border-ink-100 bg-white p-4 sm:p-5">
        <QuoteConversation messages={messages} viewer="CLIENTE" scroll />
        <div className="mt-4 border-t border-ink-100 pt-4">
          <MessageComposer action={sendChatAsCustomer} placeholder={tr("Escreva a sua mensagem…")} photosEnabled={uploadsAvailable()} />
        </div>
      </section>
    </div>
  );
}
