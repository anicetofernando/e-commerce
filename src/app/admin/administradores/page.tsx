import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTeamManager } from "@/components/admin/admin-team-manager";

export const metadata: Metadata = { title: "Administradores — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const me = await requireAdmin();
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, hasPassword: true },
  });
  return (
    <div className="max-w-3xl">
      <AdminPageHeader title="Administradores" description="Quem pode entrar neste painel. Cada pessoa escolhe a sua própria palavra-passe." />
      <AdminTeamManager admins={admins} me={me.id} />
    </div>
  );
}
