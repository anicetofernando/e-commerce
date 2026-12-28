import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProfileForm } from "@/components/account/profile-form";

export const metadata: Metadata = { title: "Os Meus Dados — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const { name, email, phone } = await requireAdmin();
  return (
    <div className="max-w-3xl">
      <AdminPageHeader title="Os Meus Dados" description="O nome e o contacto da sua conta de administrador." />
      <ProfileForm name={name} email={email} phone={phone} customer={false} />
    </div>
  );
}
