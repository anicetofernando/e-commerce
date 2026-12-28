import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { sendChatAsCompany } from "@/actions/customer-chat";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ThreadTable } from "@/components/admin/thread-table";
import { TopicHeader } from "@/components/chat/topic-header";
import { TopicPicker } from "@/components/chat/topic-picker";
import { MessageComposer } from "@/components/quote/message-composer";
import { QuoteConversation } from "@/components/quote/quote-conversation";
import { LiveRefresh } from "@/components/ui/live-refresh";
import { findTopic, getThreads, getTopicOptions, OLD_TOPIC } from "@/lib/chat-topics";
import { prisma } from "@/lib/db";
import { uploadsAvailable } from "@/lib/uploads";

export const metadata: Metadata = { title: "Conversa — Admin" };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ userId: string }>; searchParams: Promise<{ assunto?: string }> };

export default async function AdminChatPage({ params, searchParams }: Props) {
  const [{ userId }, { assunto }] = await Promise.all([params, searchParams]);
  const customer = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, company: true, email: true, phone: true } });
  if (!customer) notFound();
  const chosen = typeof assunto === "string" && assunto ? assunto : null;

  return (
    <div className="max-w-4xl">
      <LiveRefresh />
      <Link href={chosen ? `/admin/conversas/${customer.id}` : "/admin/conversas"} className="mb-2 inline-flex items-center gap-1 text-sm text-ink-500 hover:text-brand-600">
        <ArrowLeft size={14} /> {chosen ? `Conversas com ${customer.name}` : "Todas as conversas"}
      </Link>
      <AdminPageHeader title={customer.name} description={[customer.company, customer.phone, customer.email].filter(Boolean).join(" · ")} />
      <p className="mb-4 text-sm">
        <Link href={`/admin/clientes/${customer.id}`} className="font-semibold text-brand-600 hover:underline">Ver ficha do cliente</Link>
      </p>
      {chosen ? <Conversation assunto={chosen} userId={customer.id} /> : <Threads userId={customer.id} />}
    </div>
  );
}

async function Threads({ userId }: { userId: string }) {
  const [threads, groups] = await Promise.all([getThreads(userId), getTopicOptions(userId)]);
  return (
    <div className="space-y-5">
      <TopicPicker action={`/admin/conversas/${userId}`} groups={groups} label="Escrever ao cliente sobre" />
      <ThreadTable threads={threads} />
    </div>
  );
}

async function Conversation({ assunto, userId }: { assunto: string; userId: string }) {
  const old = assunto === OLD_TOPIC;
  const topic = old ? null : await findTopic(assunto, userId);
  if (!old && !topic) notFound();
  if (topic?.kind === "cotacao") redirect(topic.adminHref);

  const where = { userId, topicKey: old ? "" : assunto };
  await prisma.customerMessage.updateMany({ where: { ...where, author: "CLIENTE", isRead: false }, data: { isRead: true } });
  const messages = (await prisma.customerMessage.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 })).reverse();
  return (
    <>
      {topic && <TopicHeader topic={topic} href={topic.adminHref} />}
      <section className="rounded-xl border border-ink-100 bg-white p-4 sm:p-5">
        <QuoteConversation messages={messages} viewer="EMPRESA" scroll />
        <div className="mt-4 border-t border-ink-100 pt-4">
          {topic ? (
            <MessageComposer key={topic.key} action={sendChatAsCompany.bind(null, userId, topic.key)} placeholder="Escreva ao cliente…" photosEnabled={uploadsAvailable()} />
          ) : (
            <p className="text-sm text-ink-600">
              Estas mensagens são de antes de as conversas terem assunto.{" "}
              <Link href={`/admin/conversas/${userId}`} className="font-semibold text-brand-600 hover:underline">Responder com um assunto</Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
