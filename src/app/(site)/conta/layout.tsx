import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { AccountNav } from "@/components/account/account-nav";
import { EmailVerifyBanner } from "@/components/account/email-verify-banner";
import { requireUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { prisma } from "@/lib/db";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  // The customer area is for customers: the company works in the panel.
  if (user.role === "ADMIN") redirect("/admin");

  const [{ quoteOnlyMode }, orders, cotacoes, mensagens] = await Promise.all([
    getSiteSettings(),
    prisma.order.count({ where: { userId: user.id } }),
    prisma.quoteRequest.count({ where: { userId: user.id, customerUnread: true } }),
    prisma.customerMessage.count({ where: { userId: user.id, author: "EMPRESA", isRead: false } }),
  ]);

  return (
    <Container className="py-6 sm:py-10">
      {!user.emailVerified && <EmailVerifyBanner />}
      <div className="grid items-start gap-6 lg:gap-8 lg:grid-cols-[240px_1fr]">
        <AccountNav orders={!quoteOnlyMode || orders > 0} unread={{ cotacoes, mensagens }} />
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
