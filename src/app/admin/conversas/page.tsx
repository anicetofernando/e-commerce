import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ThreadTable } from "@/components/admin/thread-table";
import { LiveRefresh } from "@/components/ui/live-refresh";
import { getThreads } from "@/lib/chat-topics";

export const metadata: Metadata = { title: "Conversas — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminChatsPage() {
  const threads = await getThreads();
  return (
    <div>
      <LiveRefresh seconds={30} />
      <AdminPageHeader
        title="Conversas com Clientes"
        description="Cada conversa é sobre uma peça, um serviço, uma cotação ou uma encomenda. Para escrever primeiro, abra o cliente em Clientes."
      />
      <ThreadTable threads={threads} withCustomer />
    </div>
  );
}
