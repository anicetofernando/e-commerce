import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { sendChatAsCustomer } from "@/actions/customer-chat";
import { TopicHeader } from "@/components/chat/topic-header";
import { TopicPicker } from "@/components/chat/topic-picker";
import { MessageComposer } from "@/components/quote/message-composer";
import { QuoteConversation } from "@/components/quote/quote-conversation";
import { LiveRefresh } from "@/components/ui/live-refresh";
import { requireUser } from "@/lib/auth";
import { findTopic, getThreads, getTopicOptions, OLD_TOPIC, TOPIC_KIND_LABELS } from "@/lib/chat-topics";
import { prisma } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { uploadsAvailable } from "@/lib/uploads";
import { cn, formatDateTime } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Mensagens") };
}
export const dynamic = "force-dynamic";

export default async function CustomerMessagesPage({ searchParams }: { searchParams: Promise<{ assunto?: string }> }) {
  const { assunto } = await searchParams;
  const user = await requireUser();
  return typeof assunto === "string" && assunto ? <Conversation assunto={assunto} userId={user.id} /> : <ThreadList userId={user.id} />;
}

async function ThreadList({ userId }: { userId: string }) {
  const tr = await getT();
  const [threads, groups] = await Promise.all([getThreads(userId), getTopicOptions(userId)]);
  return (
    <div>
      <LiveRefresh />
      <h1 className="text-2xl font-bold text-ink-900">{tr("Mensagens")}</h1>
      <p className="mt-1 mb-6 text-sm text-ink-500">{tr("Cada conversa é sobre uma peça, um serviço, uma cotação ou uma encomenda. Avisamos por email quando respondermos.")}</p>
      <TopicPicker action="/conta/mensagens" groups={groups} label={tr("Nova conversa: sobre o que quer falar?")} />

      {threads.length > 0 && (
        <ul className="mt-6 divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-100 bg-white">
          {threads.map((t) => (
            <li key={t.id}>
              <Link href={t.href} className="block px-4 py-3.5 hover:bg-ink-50 sm:px-5">
                <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-xs text-ink-500">
                  <span className="font-semibold text-brand-700">{t.kind ? tr(TOPIC_KIND_LABELS[t.kind]) : ""}</span>
                  <span>{formatDateTime(t.date)}</span>
                </span>
                <span className={cn("mt-0.5 block text-ink-900", t.customerUnread ? "font-bold" : "font-medium")}>
                  {tr(t.name)}
                  {t.customerUnread && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">{tr("Nova")}</span>}
                </span>
                <span className="mt-0.5 block truncate text-sm text-ink-500">
                  {t.fromCompany ? "Albimaq: " : `${tr("Eu")}: `}
                  {t.body}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function Conversation({ assunto, userId }: { assunto: string; userId: string }) {
  const tr = await getT();
  const old = assunto === OLD_TOPIC;
  const topic = old ? null : await findTopic(assunto, userId);
  if (!old && !topic) notFound();
  // The messages of a quote are on its own page.
  if (topic?.kind === "cotacao") redirect(topic.href);

  const where = { userId, topicKey: old ? "" : assunto };
  await prisma.customerMessage.updateMany({ where: { ...where, author: "EMPRESA", isRead: false }, data: { isRead: true } });
  const messages = (await prisma.customerMessage.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 })).reverse();

  return (
    <div>
      <LiveRefresh />
      <Link href="/conta/mensagens" className="mb-3 inline-flex min-h-9 items-center gap-1 text-sm text-ink-500 hover:text-brand-600">
        <ChevronLeft size={16} /> {tr("Todas as mensagens")}
      </Link>
      <h1 className="mb-4 text-2xl font-bold text-ink-900">{tr(old ? "Mensagens antigas" : "Conversa")}</h1>
      {topic && <TopicHeader topic={topic} href={topic.href} />}
      <section className="rounded-xl border border-ink-100 bg-white p-4 sm:p-5">
        <QuoteConversation messages={messages} viewer="CLIENTE" scroll />
        <div className="mt-4 border-t border-ink-100 pt-4">
          {topic ? (
            <MessageComposer key={topic.key} action={sendChatAsCustomer.bind(null, topic.key)} placeholder={tr("Escreva a sua mensagem…")} photosEnabled={uploadsAvailable()} />
          ) : (
            <p className="text-sm text-ink-600">
              {tr("Para continuar, comece uma conversa com assunto.")}{" "}
              <Link href="/conta/mensagens" className="font-semibold text-brand-600 hover:underline">{tr("Escolher o assunto")}</Link>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
