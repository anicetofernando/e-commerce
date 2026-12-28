import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TOPIC_KIND_LABELS, type Topic } from "@/lib/chat-topics";
import { getT } from "@/lib/i18n/server";

/** What the conversation is about, always in sight above the messages. */
export async function TopicHeader({ topic, href }: { topic: Topic; href: string }) {
  const tr = await getT();
  return (
    <Link href={href} className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-brand-200 bg-brand-50/50 px-4 py-3 hover:border-brand-500">
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-brand-700">{tr(TOPIC_KIND_LABELS[topic.kind])}</span>
        <span className="block font-semibold break-words text-ink-900">{tr(topic.name)}</span>
      </span>
      <ArrowUpRight size={18} aria-hidden className="shrink-0 text-brand-600" />
    </Link>
  );
}
