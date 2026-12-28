import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { ThemeStyle } from "@/components/layout/theme-style";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminUserMenu } from "@/components/admin/admin-user-menu";
import { Toaster } from "@/components/ui/toaster";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  const [{ theme }, messages, reviews, quotes, chats] = await Promise.all([
    getSiteSettings(),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.review.count({ where: { isApproved: false } }),
    prisma.quoteRequest.count({ where: { adminUnread: true } }),
    prisma.customerMessage.findMany({ where: { author: "CLIENTE", isRead: false }, distinct: ["userId", "topicKey"], select: { id: true } }),
  ]);

  return (
    <div className="flex h-dvh bg-ink-50/60">
      <ThemeStyle theme={theme} />
      <AdminSidebar counts={{ messages, reviews, quotes, chats: chats.length }} />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="z-20 flex h-16 shrink-0 items-center justify-end border-b border-ink-100 bg-white pr-2 pl-16 max-lg:sticky max-lg:top-0 sm:pr-4">
          <AdminUserMenu name={admin.name} />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
