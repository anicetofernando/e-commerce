import { getT } from "@/lib/i18n/server";
import Link from "next/link";
import { MailWarning } from "lucide-react";

export async function EmailVerifyBanner() {
  const tr = await getT();
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <span className="flex items-center gap-2">
        <MailWarning size={16} className="shrink-0" />{tr("O seu email ainda não foi confirmado.")}
      </span>
      <Link href="/verificar-email" className="shrink-0 font-semibold text-amber-900 underline hover:no-underline">
        {tr("Introduzir código de confirmação")}
      </Link>
    </div>
  );
}
