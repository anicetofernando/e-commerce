import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { logout } from "@/actions/auth";
import { Toaster } from "@/components/ui/toaster";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  const [messages, reviews, quotes, chats] = await Promise.all([
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.review.count({ where: { isApproved: false } }),
    prisma.quoteRequest.count({ where: { adminUnread: true } }),
    prisma.customerMessage.findMany({ where: { author: "CLIENTE", isRead: false }, distinct: ["userId", "topicKey"], select: { id: true } }),
  ]);

  return (
    <div className="flex h-dvh bg-ink-50/60">
      <AdminSidebar counts={{ messages, reviews, quotes, chats: chats.length }} />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="z-20 flex h-16 shrink-0 items-center justify-end gap-4 border-b border-ink-100 bg-white pr-4 pl-16 max-lg:sticky max-lg:top-0 sm:pr-6">
          <span className="min-w-0 truncate text-sm text-ink-600">
            Sessão de <Link href="/admin/perfil" title="Os meus dados" className="font-semibold text-ink-900 hover:text-brand-600">{admin.name}</Link>
          </span>
          <form action={logout}>
            <button type="submit" className="text-sm font-medium text-ink-500 hover:text-brand-600">
              Sair
            </button>
          </form>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
